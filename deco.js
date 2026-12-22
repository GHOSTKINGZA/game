/* deco.js — ของตกแต่ง + ลูกเล่นหลังร้าน (ห้องช่าง)
   ตุ๊กตามาสคอตกะดึก (ออกแบบเอง) · ตู้เย็นเครื่องดื่ม · แมวบนโต๊ะ · พัดลม · นาฬิกา · ตู้เซิร์ฟเวอร์ · ป้ายนีออน · ต้นไม้ */
const Deco=(()=>{
const TOP=-2.78,F=-7,items={},clickers=[];
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:.05},o));
const glow=c=>new THREE.MeshBasicMaterial({color:c});
const add=(geo,m,par,x,y,z)=>{const o=new THREE.Mesh(geo,m.isMaterial?m:mat(m));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;par.add(o);return o};
const B=(par,x,y,z,w,h,d,m)=>add(new THREE.BoxGeometry(w,h,d),m,par,x,y,z);
const S=(par,x,y,z,r,m,sx=1,sy=1,sz=1)=>{const o=add(new THREE.SphereGeometry(r,20,14),m,par,x,y,z);o.scale.set(sx,sy,sz);return o};
const C=(par,x,y,z,r1,r2,h,m)=>add(new THREE.CylinderGeometry(r1,r2,h,18),m,par,x,y,z);
const grp=(x,y,z,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;sc.add(g);return g};
const ctex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);return t};
const say2=(th,en)=>{if(typeof say=='function')say([th,en])};

/* ---------- ตุ๊กตามาสคอตกะดึก (ตัวละครออกแบบใหม่ของร้าน) ---------- */
const mascots=[];
function mascot(o){const g=grp(o.x,o.y,o.z,o.ry);g.scale.setScalar(o.s);const body=new THREE.Group();g.add(body);
 const fur=mat(o.col,{roughness:.95}),fur2=mat(o.col2,{roughness:.95}),dark=mat(0x1a1420,{roughness:.6});
 S(body,0,1.05,0,.62,fur,1,1.1,.9);S(body,0,1.0,.28,.4,fur2,1,1.15,.5);                         /* ลำตัว + พุง */
 [-1,1].forEach(sg=>{S(body,sg*.32,.32,.12,.22,fur,1,1.3,1);S(body,sg*.32,.1,.24,.17,fur2,1,.6,1.2)}); /* ขา */
 const arms=[-1,1].map(sg=>{const a=new THREE.Group();a.position.set(sg*.58,1.35,0);body.add(a);S(a,0,-.3,0,.17,fur,1,2,1);S(a,0,-.62,.02,.15,fur2);a.rotation.z=sg*.35;return a});
 const head=new THREE.Group();head.position.set(0,1.95,0);body.add(head);
 S(head,0,0,0,.55,fur,1.05,.95,1);S(head,0,-.12,.38,.27,fur2,1.2,.85,.8);S(head,0,-.02,.6,.07,dark);           /* หัว ปาก จมูก */
 const eyeM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:o.eye,emissiveIntensity:.2}),pupil=mat(0x111111);
 const eyes=[-1,1].map(sg=>{const e=S(head,sg*.2,.12,.44,.12,eyeM);S(head,sg*.2,.12,.555,.055,pupil);return e});
 if(o.kind=='cat'){[-1,1].forEach(sg=>{const ear=add(new THREE.ConeGeometry(.18,.42,4),fur,head,sg*.32,.5,0);ear.rotation.z=-sg*.35});
  [-1,1].forEach(sg=>[-.05,.05].forEach(dy=>{const w=B(head,sg*.42,-.1+dy,.45,.32,.012,.012,dark);w.rotation.z=sg*dy*3}));
  const tail=new THREE.Group();tail.position.set(0,.6,-.5);body.add(tail);for(let i=0;i<6;i++)S(tail,0,i*.16,-i*.06,.1,i%2?fur2:fur);o.tail=tail;
  const bolt=new THREE.Mesh(new THREE.PlaneGeometry(.36,.46),new THREE.MeshBasicMaterial({map:ctex(64,82,(c)=>{c.fillStyle='#fde047';c.beginPath();c.moveTo(38,2);c.lineTo(10,46);c.lineTo(30,46);c.lineTo(22,80);c.lineTo(56,30);c.lineTo(34,30);c.closePath();c.fill()}),transparent:true}));bolt.position.set(0,1.12,.48);body.add(bolt)}
 else if(o.kind=='coon'){[-1,1].forEach(sg=>{S(head,sg*.4,.42,0,.16,fur,1,1,.5)});B(head,0,.12,.43,.62,.17,.1,dark);
  const tail=new THREE.Group();tail.position.set(0,.55,-.5);tail.rotation.x=-.6;body.add(tail);for(let i=0;i<7;i++)S(tail,0,i*.14,0,.16-i*.008,i%2?dark:fur2);o.tail=tail}
 else if(o.kind=='peng'){const bk=add(new THREE.ConeGeometry(.1,.3,10),0xff9f1c,head,0,-.08,.62);bk.rotation.x=Math.PI/2;
  arms.forEach(a=>a.scale.set(.8,1.2,.4));const cap=C(head,0,.5,0,.3,.42,.22,0x2563eb);C(head,0,.63,0,.05,.05,.12,0xf472b6);S(head,0,.72,0,.08,0xf472b6)}
 if(o.tag){const t=new THREE.Mesh(new THREE.PlaneGeometry(.5,.18),new THREE.MeshBasicMaterial({map:ctex(128,46,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#111';c.font='bold 26px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.tag,w/2,h/2+1)})}));t.position.set(0,1.5,.54);t.rotation.x=-.2;body.add(t)}
 const m={g,body,head,arms,eyes,eyeM,o,hop:0,look:0,base:o.ry,name:o.name,lines:o.lines};g.traverse(x=>x.userData.click=()=>poke(m));clickers.push(g);mascots.push(m);return m}
mascot({x:-8.4,y:TOP,z:-4.2,ry:.35,s:.95,kind:'coon',col:0x8d8f99,col2:0xd9dbe2,eye:0x38bdf8,tag:'RAM-RAM',name:'แรมแรม',lines:[['แรมแรมขอเตือน: แรม 2 แท่งให้ใส่ช่อง 2 กับ 4 นะ','Ram-Ram says: two sticks go in slots 2 and 4'],['อย่าลืมเสียบสาย EPS 8 พินด้วยล่ะ','Don\'t forget the 8-pin EPS cable']]});
mascot({x:-7.0,y:TOP,z:-4.6,ry:.2,s:.8,kind:'peng',col:0x1f2937,col2:0xf8fafc,eye:0xf472b6,tag:'PIXEL',name:'พิกเซล',lines:[['พิกเซลชอบไฟ RGB ที่สุดเลย!','Pixel loves RGB lights!'],['ซิลิโคนแค่เม็ดถั่วก็พอนะ','A pea of thermal paste is enough']]});
const big=mascot({x:-12.6,y:F,z:-6.5,ry:.55,s:3.1,kind:'cat',col:0xf97316,col2:0xfde7c8,eye:0x4ade80,tag:'O.C.',name:'โอเวอร์คล็อก',lines:[['โอเวอร์คล็อกเฝ้าร้านตอนกลางคืนเอง','Overclock guards the shop at night'],['เมี้ยว… ประกอบเสร็จแล้วกดเปิดเครื่องสิ','Meow… done? Press power!']]});
const BIG_SPOTS=[[-12.6,-6.5,.55],[-14.5,-1.5,.9],[-11.2,-9.5,.3]];let bigSpot=0;
function poke(m){m.hop=.7;const night=!!s.dim;
 if(night){m.flare=1.2;if(typeof FX!='undefined'&&FX.hiss){m.o.kind=='cat'?(FX.hiss(),setTimeout(FX.meow,520)):FX.hiss()}else[180,140,110].forEach((f,i)=>tone(f,.18,'sawtooth',.06,i*.08));say2('👀 '+m.name+' จ้องมองคุณในความมืด…','👀 '+(m.name)+' is staring at you in the dark…');
  if(Settings.st.fx){const f=$('flash');if(f){f.className='on';setTimeout(()=>f.className='',120)}}}
 else{[900,1200].forEach((f,i)=>tone(f,.06,'square',.04,i*.07));const l=m.lines[Math.random()*m.lines.length|0];say2('🧸 '+l[0],'🧸 '+l[1])}}

/* ---------- ตู้เย็นเครื่องดื่ม (คลิกเพื่อดื่ม: ขันสกรูเร็วขึ้น) ---------- */
let fridgeOpen=0,drinkCD=0,drinkT=0;
{const g=items.fridge=grp(13.2,F,-7.2,-.5);const body=mat(0xe11d48,{roughness:.35,metalness:.3});B(g,0,1.9,0,2.4,3.8,2.2,body);
 B(g,0,1.9,1.05,2.1,3.5,.1,mat(0x111827));for(let r=0;r<3;r++){B(g,0,.8+r*1.05,.5,2,.06,1.6,mat(0xdbe3ea));for(let i=0;i<5;i++){const cn=C(g,-.8+i*.4,1.08+r*1.05,.5,.13,.13,.5,[0x22c55e,0x3b82f6,0xf59e0b,0xa855f7,0xef4444][(i+r)%5]);cn.castShadow=false}}
 const lightIn=B(g,0,3.55,.5,1.8,.05,1.4,glow(0xeaf6ff));
 const door=new THREE.Group();door.position.set(1.2,0,1.12);g.add(door);const dm=mat(0xe11d48,{roughness:.35,metalness:.3});B(door,-1.2,1.9,.06,2.4,3.8,.14,dm);B(door,-2.2,2.2,.18,.1,1.4,.1,mat(0xd1d5db,{metalness:.8}));
 const lg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),new THREE.MeshBasicMaterial({map:ctex(256,96,(c,w,h)=>{c.fillStyle='#fff';c.font='900 52px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('⚡ VOLT',w/2,h/2)}),transparent:true}));lg.position.set(-1.2,2.9,.14);door.add(lg);
 items.fridge.userData={door,lightIn};g.traverse(x=>x.userData.click=drink);clickers.push(g)}
function drink(){fridgeOpen=2.2;if(drinkCD>0){say2(`🥤 ดื่มไปแล้ว รออีก ${Math.ceil(drinkCD)} วินาที`,`🥤 Already had one — wait ${Math.ceil(drinkCD)}s`);tone(220,.08);return}
 drinkCD=45;drinkT=15;window.screwBoost=Math.max(window.screwBoost||1,1.8);[520,660,880].forEach((f,i)=>tone(f,.08,'square',.05,i*.07));say2('🥤 ซ่า! เครื่องดื่มชูกำลัง ขันสกรูเร็วขึ้น 15 วินาที','🥤 Fizz! Energy drink: faster screws for 15s')}

/* ---------- แมวนอนบนโต๊ะ (ลูบได้) ---------- */
let pet=0;const hearts=[];
{const g=items.cat=grp(8.6,TOP,2.6,-.6);const cush=C(g,0,.08,0,.75,.8,.16,0x7c3aed);cush.castShadow=false;
 const fur=mat(0x9ca3af,{roughness:1}),wh=mat(0xf3f4f6,{roughness:1});const b=S(g,0,.38,0,.42,fur,1.3,.75,1);S(g,.42,.42,.2,.24,fur);S(g,.5,.38,.34,.12,wh,1,.8,1);
 [-1,1].forEach(sg=>{const e=add(new THREE.ConeGeometry(.08,.17,4),fur,g,.42+sg*.11,.65,.18);e.rotation.z=-sg*.3});
 [-1,1].forEach(sg=>B(g,.42+sg*.08,.46,.43,.07,.012,.01,mat(0x111111)));
 const tail=new THREE.Group();tail.position.set(-.5,.3,0);g.add(tail);for(let i=0;i<5;i++)S(tail,-i*.1,0,i*.08,.07,fur);
 items.cat.userData={tail,b};g.traverse(x=>x.userData.click=petCat);clickers.push(g);
 for(let i=0;i<6;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex(64,64,(c)=>{c.font='48px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('💗',32,36)}),transparent:true,opacity:0,depthWrite:false}));sp.scale.set(.4,.4,1);g.add(sp);hearts.push({sp,t:-1})}}
function petCat(){pet=2.5;hearts.forEach((h,i)=>h.t=i*.18);if(typeof FX!='undefined'&&FX.purr){FX.meow();setTimeout(FX.purr,450)}else{tone(110,.5,'sine',.06)}say2('🐱 ครืดดด… แมวชอบให้ลูบ (โชคดีขึ้นนิดนึง)','🐱 Purrr… the cat enjoys that')}

/* ---------- พัดลมตั้งพื้น ---------- */
let fanOn=true,fanSpin=0;
{const g=items.fan=grp(-14.5,F,3.5,.7);C(g,0,.1,0,.9,1,.2,0x1f2937);C(g,0,2.2,0,.08,.08,4.2,mat(0xcbd5e1,{metalness:.7}));
 const head=new THREE.Group();head.position.set(0,4.5,0);g.add(head);C(head,0,0,-.3,.3,.3,.6,0x1f2937).rotation.x=Math.PI/2;
 const cage=add(new THREE.TorusGeometry(1.05,.04,6,32),mat(0xcbd5e1,{metalness:.7}),head,0,0,.1);const rotor=new THREE.Group();rotor.position.z=.08;head.add(rotor);
 for(let i=0;i<3;i++){const bl=B(rotor,0,.5,0,.42,.9,.04,mat(0x38bdf8,{transparent:true,opacity:.85}));bl.position.set(Math.sin(i*2.094)*.5,Math.cos(i*2.094)*.5,0);bl.rotation.z=-i*2.094}
 S(rotor,0,0,.05,.15,0x1f2937);items.fan.userData={head,rotor};g.traverse(x=>x.userData.click=()=>{fanOn=!fanOn;tone(fanOn?700:400,.05,'square',.04);say2(fanOn?'🌀 เปิดพัดลม':'🌀 ปิดพัดลม',fanOn?'🌀 Fan on':'🌀 Fan off')});clickers.push(g)}

/* ---------- นาฬิกาแขวน (บอกเวลาในเกม) ---------- */
{const g=items.clock=grp(-14.5,5.2,-11.85);const face=new THREE.Mesh(new THREE.CircleGeometry(1.3,40),new THREE.MeshStandardMaterial({map:ctex(256,256,(c,w)=>{c.fillStyle='#fff';c.beginPath();c.arc(128,128,124,0,7);c.fill();c.lineWidth=14;c.strokeStyle='#111827';c.stroke();
  c.fillStyle='#111827';c.font='bold 28px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;c.fillText(i,128+Math.sin(a)*92,128-Math.cos(a)*92)}c.fillStyle='#b3121f';c.font='bold 18px "Sign Mitr",sans-serif';c.fillText('.COM',128,170)}),roughness:.6}));g.add(face);
 const hand=(len,w,col)=>{const p=new THREE.Group();p.position.z=.03;g.add(p);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,len),new THREE.MeshBasicMaterial({color:col}));m.position.y=len/2-.1;p.add(m);return p};
 items.clock.userData={h:hand(.7,.09,0x111827),m:hand(1.05,.06,0x111827),sec:hand(1.1,.025,0xe11d48)}}

/* ---------- ตู้เซิร์ฟเวอร์ไฟกะพริบ ---------- */
const leds=[];
{const g=items.rack=grp(17.5,F,-9,-.35);B(g,0,3.5,0,2.6,7,2.4,mat(0x111827,{roughness:.4,metalness:.5}));
 for(let u=0;u<10;u++){B(g,0,.8+u*.6,1.21,2.3,.5,.04,mat(0x1f2937,{metalness:.6}));for(let i=0;i<6;i++){const m=new THREE.MeshBasicMaterial({color:0x22c55e});const l=add(new THREE.BoxGeometry(.08,.08,.02),m,g,-.95+i*.14,.8+u*.6,1.24);l.castShadow=false;leds.push({m,p:Math.random()*10,sp:1+Math.random()*5})}}
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,6.6),new THREE.MeshStandardMaterial({color:0x93c5fd,transparent:true,opacity:.12,metalness:.9,roughness:.05}));gl.position.set(0,3.5,1.27);g.add(gl)}

/* ---------- ป้ายนีออน + โปสเตอร์ + บอร์ดเครื่องมือ + ต้นไม้ ---------- */
const neons=[];
function neon(x,y,z,ry,w,h,txt,col){const m=new THREE.MeshBasicMaterial({map:ctex(512,Math.round(512*h/w),(c,W,H)=>{c.textAlign='center';c.textBaseline='middle';c.font=`900 ${Math.round(H*.55)}px "Sign Mitr",sans-serif`;c.shadowColor=col;c.shadowBlur=24;c.strokeStyle=col;c.lineWidth=8;c.strokeText(txt,W/2,H/2);c.fillStyle='#fff';c.fillText(txt,W/2,H/2)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.y=ry;sc.add(p);neons.push({m,p:Math.random()*9});return p}
neon(14.5,5.2,-11.8,0,6,1.5,'LEVEL UP','#f472b6');neon(-21.85,6.3,4,Math.PI/2,6,1.4,'GAME ON','#22d3ee');neon(21.85,6.3,4,-Math.PI/2,6,1.4,'OPEN 24/7','#a3e635');
[[-14.5,1.2,'#7c3aed','NIGHT SHIFT','มาสคอตเฝ้าร้าน'],[14.5,1.6,'#0ea5e9','BUILD · BOOT · PLAY','ประกอบเอง ภูมิใจเอง']].forEach(([x,y,col,a,b])=>{const g=grp(x,y,-11.88);B(g,0,0,0,3.4,4.4,.08,mat(0x111111));
 const p=new THREE.Mesh(new THREE.PlaneGeometry(3.1,4.1),new THREE.MeshStandardMaterial({map:ctex(310,410,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,col);gr.addColorStop(1,'#0f172a');c.fillStyle=gr;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<12;i++){c.beginPath();c.arc(Math.random()*w,Math.random()*h*.6,8+Math.random()*30,0,7);c.fill()}
  c.fillStyle='#fff';c.textAlign='center';c.font='900 34px "Sign Mitr",sans-serif';c.fillText(a,w/2,h-120,w-28);c.font='bold 22px "Sign Mitr",sans-serif';c.fillText(b,w/2,h-80);c.font='60px "Sign Mitr",sans-serif';c.fillText(x<0?'🌙':'🛠',w/2,140)}),roughness:.7}));p.position.z=.05;g.add(p)});
{const g=grp(-6,F,-10.6);C(g,0,.8,0,1.1,.8,1.6,0xb45309);const lm=mat(0x15803d,{roughness:.9});for(let i=0;i<9;i++){const l=add(new THREE.ConeGeometry(.35,2.6,6),lm,g,Math.sin(i*2.4)*.4,2.6+Math.random()*.8,Math.cos(i*2.4)*.4);l.rotation.set(Math.cos(i*2.4)*.5,0,Math.sin(i*2.4)*.5)}}
{const g=grp(6.2,F,-10.6);C(g,0,.6,0,.9,.7,1.2,0x334155);const lm=mat(0x65a30d,{roughness:.9});for(let i=0;i<14;i++){const l=S(g,Math.sin(i)*.6,1.6+i*.16,Math.cos(i*1.3)*.5,.45,lm,1,.6,1)}}

/* ---------- ประตูกลับหน้าร้าน (ผนังหลังซ้าย) ---------- */
{const g=items.door=grp(-18.8,F,-11.85);const fr=mat(0x3b2a1e,{roughness:.6});B(g,-2.6,6.6,0,.4,13.2,.4,fr);B(g,2.6,6.6,0,.4,13.2,.4,fr);B(g,0,13.3,0,5.6,.4,.4,fr);
 const hinge=new THREE.Group();hinge.position.set(-2.4,0,.15);g.add(hinge);
 const pm=World.doorMat('หน้าร้าน',12.8/4.8);
  B(hinge,2.4,6.4,0,4.8,12.8,.3,pm);{const bk=new THREE.Mesh(new THREE.PlaneGeometry(4.9,12.9),new THREE.MeshBasicMaterial({color:0x000000}));bk.position.set(0,6.45,.02);g.add(bk)}{const brass=mat(0xd4af37,{metalness:.85,roughness:.25});B(hinge,4.25,4.95,.2,.42,1.5,.1,brass);S(hinge,4.25,5.3,.38,.16,brass);B(hinge,3.75,5.3,.45,1.15,.2,.16,brass)}items.door.userData={hinge,open:0};
 const sgn=new THREE.Mesh(new THREE.PlaneGeometry(6,1.3),new THREE.MeshBasicMaterial({map:ctex(512,110,(c,w,h)=>{c.fillStyle='#14181f';c.fillRect(0,0,w,h);c.fillStyle='#4fd1c5';c.font='bold 52px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🚪 ไปหน้าร้าน →',w/2,h/2)})}));sgn.position.set(0,14.4,.25);g.add(sgn);
 g.traverse(x=>x.userData.click=()=>{items.door.userData.until=performance.now()+1500;if(typeof Shop!='undefined')Shop.fromWorkshop()});clickers.push(g)}
/* ---------- คลิกของในห้อง ---------- */
let down=null;
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',e=>{if(!down||s.view!='bench'||e.target!=cv)return;const mv=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(mv>6)return;
 const h=ray(e,cam).intersectObjects(clickers,true)[0];if(h&&h.object.userData.click)h.object.userData.click()});

/* ---------- อัปเดตทุกเฟรม ---------- */
const v=new THREE.Vector3();let creepT=12;

/* ---------- กล้องห้องช่าง: เลื่อน (pan) ได้ด้วยคลิกขวา/Shift/ปุ่มกลางลาก และคีย์บอร์ด ---------- */
const bcam={pan:null,keys:{}};
const clampT=()=>{g0.t[0]=Math.max(-18,Math.min(18,g0.t[0]));g0.t[1]=Math.max(-6,Math.min(8,g0.t[1]));g0.t[2]=Math.max(-10,Math.min(15,g0.t[2]))};
function bPan(dx,dy){const th=o.th,k=g0.r*.0016;g0.t[0]-=Math.cos(th)*dx*k;g0.t[2]+=Math.sin(th)*dx*k;g0.t[1]+=dy*k;clampT()}
addEventListener('pointerdown',e=>{if(s.view!='bench'||walk.on||e.target!==cv)return;if(e.button==2||e.button==1||e.shiftKey){bcam.pan={x:e.clientX,y:e.clientY};e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener('pointermove',e=>{if(!bcam.pan)return;bPan(e.clientX-bcam.pan.x,e.clientY-bcam.pan.y);bcam.pan={x:e.clientX,y:e.clientY}},true);
addEventListener('pointerup',()=>{bcam.pan=null},true);
cv.addEventListener('contextmenu',e=>{if(s.view=='bench')e.preventDefault()});
const BK=['w','a','s','d','q','e','r','arrowup','arrowdown','arrowleft','arrowright'];
addEventListener('keydown',e=>{if(s.view!='bench'||walk.on||PC.isOpen||(typeof Arcade!='undefined'&&Arcade.isOpen)||e.ctrlKey||e.metaKey)return;if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName))return;
 const k=keyName(e);if(!BK.includes(k))return;if(k=='r'){setCam(s.cam||'all');tone(600,.05,'triangle');return}bcam.keys[k]=1;e.preventDefault()});
addEventListener('keyup',e=>{delete bcam.keys[keyName(e)]});addEventListener('blur',()=>{for(const k in bcam.keys)delete bcam.keys[k]});
function camKeys(dt){const K=bcam.keys;if(walk.on||s.view!='bench')return;const v=g0.r*.9*dt;let moved=0;
 const lr=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),fb=(K.w?1:0)-(K.s?1:0),ud=(K.arrowup?1:0)-(K.arrowdown?1:0);
 if(lr){g0.t[0]+=Math.cos(o.th)*lr*v;g0.t[2]-=Math.sin(o.th)*lr*v;moved=1}
 if(fb){g0.t[0]-=Math.sin(o.th)*fb*v;g0.t[2]-=Math.cos(o.th)*fb*v;g0.r=Math.max(2,Math.min(32,g0.r*(1-fb*dt*.4)));moved=1}
 if(ud){g0.t[1]+=ud*v;moved=1}if(K.q){g0.th+=dt*1.4}if(K.e){g0.th-=dt*1.4}if(moved)clampT()}
function frame(dt,T){const night=!!s.dim;camKeys(dt);try{idleTick(dt)}catch(e){window._idleErr=String(e&&e.stack||e)}if(walk.on){if(s.view!='bench')walkStop();else walkTick(dt)}
 mascots.forEach((m,i)=>{const g=m.g;
  if(m.hop>0){m.hop-=dt;m.body.position.y=Math.abs(Math.sin(m.hop*14))*.25*m.hop}else m.body.position.y=Math.sin(T*1.6+i)*.015;
  m.arms.forEach((a,k)=>a.rotation.x=m.hop>0?Math.sin(m.hop*20)*.8:Math.sin(T*1.2+i+k)*.06);
  if(m.o.tail)m.o.tail.rotation.z=Math.sin(T*(night?1:2)+i)*.35;
  /* กลางคืน: หันหัวตามกล้อง ตาเรืองแสง */
  let want=0;if(night){v.copy(cam.position);g.worldToLocal(v);want=Math.max(-1.2,Math.min(1.2,Math.atan2(v.x,v.z)))}
  m.look+=(want-m.look)*Math.min(1,dt*(night?.8:3));m.head.rotation.y=m.look;m.head.rotation.z=night?Math.sin(T*.7+i)*.08:Math.sin(T*1.1+i)*.04;
  m.flare=Math.max(0,(m.flare||0)-dt);m.eyeM.emissiveIntensity=(night?1.3+Math.sin(T*3+i)*.3:.15)+m.flare*3});
 /* กะดึก: ตัวใหญ่แอบย้ายที่ตอนไม่มีใครสังเกต */
 if(night&&!PC.isOpen){if((creepT-=dt)<=0){creepT=14+Math.random()*16;bigSpot=(bigSpot+1)%BIG_SPOTS.length;const [x,z,ry]=BIG_SPOTS[bigSpot];big.g.position.set(x,F,z);big.g.rotation.y=ry;if(typeof FX!='undefined'&&FX.meow)FX.meow();else tone(60,.6,'sine',.06)}}
 else if(bigSpot!==0){bigSpot=0;const [x,z,ry]=BIG_SPOTS[0];big.g.position.set(x,F,z);big.g.rotation.y=ry}
 /* ตู้เย็น */
 const fu=items.fridge.userData;if(fridgeOpen>0)fridgeOpen-=dt;fu.door.rotation.y+=((fridgeOpen>0?-1.6:0)-fu.door.rotation.y)*Math.min(1,dt*6);fu.lightIn.material.color.setHex(fridgeOpen>0?0xeaf6ff:0x64748b);
 if(drinkCD>0)drinkCD-=dt;if(drinkT>0){drinkT-=dt;if(drinkT<=0&&window.screwBoost===1.8){window.screwBoost=1;say2('🥤 หมดฤทธิ์เครื่องดื่มแล้ว','🥤 The drink wore off')}}
 {const du=items.door.userData,op=(walk.on&&du.near)||performance.now()<(du.until||0);du.hinge.rotation.y+=((op?-1.3:0)-du.hinge.rotation.y)*Math.min(1,dt*5);if(!walk.on)du.near=false}
 /* แมว */
 const cu=items.cat.userData;cu.tail.rotation.y=Math.sin(T*(pet>0?6:1.2))*.5;cu.b.scale.y=.75+Math.sin(T*(pet>0?3:1.5))*.03;if(pet>0)pet-=dt;
 hearts.forEach((h,i)=>{if(h.t<0)return;h.t+=dt;const k=h.t;h.sp.position.set(Math.sin(k*4+i)*.3,.8+k*.9,0);h.sp.material.opacity=k<1.6?Math.sin(k/1.6*Math.PI):0;if(k>1.6)h.t=-1});
 /* พัดลม */
 const fd=items.fan.userData;fanSpin+=((fanOn?1:0)-fanSpin)*Math.min(1,dt*2);fd.rotor.rotation.z-=dt*22*fanSpin;fd.head.rotation.y=Math.sin(T*.4)*.6*fanSpin;
 /* นาฬิกา */
 const ck=items.clock.userData,hr=(s.clock||8)%12,mn=((s.clock||8)%1)*60;ck.h.rotation.z=-hr/12*Math.PI*2;ck.m.rotation.z=-mn/60*Math.PI*2;ck.sec.rotation.z=-(T%60)/60*Math.PI*2;
 /* ไฟเซิร์ฟเวอร์ + นีออน */
 leds.forEach(l=>{const on=Math.sin(T*l.sp+l.p)>.2;l.m.color.setHex(on?(l.p>8?0xf59e0b:0x22c55e):0x052e16)});
 neons.forEach(n=>{n.m.opacity=Math.sin(T*13+n.p)>-.93?(night?1:.75):.15})}

/* =====================================================================
   เดินในห้องช่าง (POV): ตัวละครขนาดคนจริงเทียบกับโต๊ะ (โต๊ะสูง ~75 ซม.)
   ===================================================================== */
const W_SC=5.4,WN=makeNav({C:.25,X0:-23,Z0:-13,W:184,H:136,LOW:F+1.4,TOP:F+8,R:4});   /* same walk map as the street, at workshop scale */
const walk={on:false,f:null,yaw:0,pitch:-.1,third:false,y:0,vy:0,ph:0,keys:{},drag:null,fov0:null};
function wCan(x,z){const R=1.3;if(x<-21+R||x>21-R||z<-11.85+R||z>19-R)return false;
 if(Math.abs(big.g.position.x-x)<2.2&&Math.abs(big.g.position.z-z)<2.2)return false;
 return !WN.solid(x,z)}
function walkStart(look){if(walk.on)return;if(walk.f){sc.remove(walk.f.g);walk.f=null}WN.build(sc,new Set([big.g,items.door,idleT&&idleT.f.g]),[]);const lk=Object.assign({female:false,skin:0xe0ac84,shirt:0xb3121f,pants:0x222222,hair:0x14100e,acc:1,acc2:1,h:1},look||{},{noModel:1});
 walk.p=null;if(walk.f)sc.remove(walk.f.g);walk.f=(typeof Hero!='undefined'&&Hero.ready&&Hero.make())||Shop.figure(lk);walk.f.g.scale.multiplyScalar(W_SC);walk.f.g.position.set(-18.8,F,-7.2);walk.f.g.traverse(o=>{o.castShadow=true});sc.add(walk.f.g);
 walk.on=true;walk.yaw=Math.PI*.2;walk.pitch=-.12;walk.y=0;walk.vy=0;walk.third=true;walk.fov0=cam.fov;cam.fov=68;cam.updateProjectionMatrix();
 say2('🚶 เดินในห้องช่างได้แล้ว · WASD เดิน · ลากเมาส์มอง · Space กระโดด · V สลับมุมมอง · เดินเข้าประตูเพื่อกลับหน้าร้าน · Esc ไปที่โต๊ะ','🚶 Walk the workshop · WASD · drag to look · Space jump · V switch view · door → shop · Esc → desk');if(typeof ui=='function')ui()}
function walkStop(){if(!walk.on)return;walk.on=false;if(walk.f){sc.remove(walk.f.g);walk.f=null}cam.fov=walk.fov0||40;cam.updateProjectionMatrix();for(const k in walk.keys)delete walk.keys[k];if(typeof ui=='function')ui()}
addEventListener('keydown',e=>{if(!walk.on||s.view!='bench')return;if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName)||PC.isOpen||(typeof Arcade!='undefined'&&Arcade.isOpen))return;
 const k=keyName(e);if(k=='escape'){walkStop();e.stopImmediatePropagation();e.preventDefault();return}
 if(k=='v'){walk.third=!walk.third}else if(k==' '){if(walk.y<=.001)walk.vy=13;tone(330,.08,'triangle',.05)}else if(['w','a','s','d','q','e','shift','c','control','arrowup','arrowdown','arrowleft','arrowright'].includes(k))walk.keys[k]=1;else return;
 e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{delete walk.keys[keyName(e)]},true);addEventListener('blur',()=>{for(const k in walk.keys)delete walk.keys[k]});
cv.addEventListener('pointerdown',e=>{if(walk.on&&s.view=='bench')walk.drag={x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!walk.drag||!walk.on)return;walk.yaw-=(e.clientX-walk.drag.x)*.0045;walk.pitch=Math.max(-1.2,Math.min(1.1,walk.pitch-(e.clientY-walk.drag.y)*.0035));walk.drag={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',()=>{walk.drag=null});
const wv=new THREE.Vector3();
const slideW=(P,mx,mz,ok)=>{const x=P.x,z=P.z;if(ok(x+mx,z))P.x+=mx;if(ok(P.x,z+mz))P.z+=mz;const want=Math.hypot(mx,mz),got=Math.hypot(P.x-x,P.z-z);if(got>want*.6)return;   /* blocked: glide round the obstacle instead of sticking to it */
  for(const a of [.6,-.6,1.1,-1.1,1.5,-1.5]){const c=Math.cos(a),s=Math.sin(a),dx=(mx*c-mz*s)*.8,dz=(mx*s+mz*c)*.8;if(ok(x+dx,z+dz)){P.x=x+dx;P.z=z+dz;return}}};
const unstickW=(P,ok,st,dt)=>{if(ok(P.x,P.z)){st.stuckT=0;return}st.stuckT=(st.stuckT||0)+dt;if(st.stuckT<.35)return;st.stuckT=0;for(let r=.25;r<=8;r+=.25)for(let k=0,n=Math.max(8,Math.round(r*16));k<n;k++){const a=k/n*6.2832,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;if(ok(x,z)){P.x=x;P.z=z;return}}};
function walkTick(dt){const f=walk.f,g=f.g,K=walk.keys;if(window.Pad){Pad.show(true,()=>{if(walk.y<=.001)walk.vy=13});Pad.keys(K)}
 const fw=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0),rt=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0);if(K.q)walk.yaw+=dt*1.8;if(K.e)walk.yaw-=dt*1.8;
 const crouch=!!(K.c||K.control),run=!!K.shift&&!crouch;
 if(walk.y<=.05)unstickW(g.position,wCan,walk,dt);   /* never trapped inside furniture */
 let moving=false;if(fw||rt){const sp=(crouch?4:run?19:9)*dt,fx=Math.sin(walk.yaw),fz=Math.cos(walk.yaw),len=Math.hypot(fw,rt),mx=(fx*fw-fz*rt)/len*sp,mz=(fz*fw+fx*rt)/len*sp,x=g.position.x,z=g.position.z;
  slideW(g.position,mx,mz,wCan);moving=Math.hypot(g.position.x-x,g.position.z-z)>sp*.2;walk.dir=Math.atan2(mx,mz)}
 if(!walk.third)g.rotation.y=walk.yaw;else{let dlt=(moving?walk.dir:g.rotation.y)-g.rotation.y;dlt=Math.atan2(Math.sin(dlt),Math.cos(dlt));g.rotation.y+=dlt*Math.min(1,dt*6)}
 walk.vy-=40*dt;walk.y=Math.max(0,walk.y+walk.vy*dt);if(walk.y==0)walk.vy=0;g.position.y=F+walk.y;g.visible=walk.third;
 walk.p=walk.p||{t:0,speed:1};walk.p.f=f;walk.p.t+=dt;walk.p.v=crouch?.75:run?3.6:1.6;Shop.anim(walk.p,dt,moving,{run,crouch,air:walk.y>.05});walk.crouch=crouch;
 /* กล้อง */const hh=(walk.crouch?1.12:1.55)*W_SC,fx=Math.sin(walk.yaw),fz=Math.cos(walk.yaw),cp=Math.cos(walk.pitch),look=wv.set(fx*cp,Math.sin(walk.pitch),fz*cp);
 if(walk.third){const tx=g.position.x,ty=g.position.y+1.4*W_SC,tz=g.position.z;cam.position.set(tx-look.x*14,ty-look.y*14+2,tz-look.z*14);cam.position.y=Math.min(9,Math.max(-6.5,cam.position.y));cam.position.x=Math.max(-21.3,Math.min(21.3,cam.position.x));cam.position.z=Math.max(-11.4,Math.min(19.3,cam.position.z));cam.lookAt(tx+look.x*6,ty+look.y*6,tz+look.z*6)}
 else{cam.position.set(g.position.x+fx*.8,g.position.y+hh,g.position.z+fz*.8);cam.lookAt(cam.position.x+look.x,cam.position.y+look.y,cam.position.z+look.z)}
 /* เดินเข้าประตู → กลับหน้าร้าน */
 if(Math.abs(g.position.x+18.8)<2.4&&g.position.z<-9.9&&!walk.leaving){walk.leaving=1;items.door.userData.until=performance.now()+1500;if(typeof Shop!='undefined')Shop.fromWorkshop();setTimeout(()=>{walk.leaving=0},800)}
 items.door.userData.near=Math.abs(g.position.x+18.8)<5&&g.position.z<-6}

/* ช่างประจำโต๊ะ: ยืนพิมพ์งานข้างโต๊ะตอนไม่ได้เดิน (ตัวเดียวกับที่เดินได้) */
let idleT=null;
function idleTick(dt){if(walk.on||s.view!='bench'){if(idleT)idleT.f.g.visible=false;return}
 if(idleT&&!idleT.f.hero&&typeof Hero!='undefined'&&Hero.ready){sc.remove(idleT.f.g);idleT=null}
 if(!idleT){const f=(typeof Hero!='undefined'&&Hero.ready&&Hero.make())||Shop.figure({female:false,skin:0xe0ac84,shirt:0xb3121f,pants:0x222222,hair:0x14100e,acc:1,acc2:1,h:1,noModel:1});f.g.scale.multiplyScalar(W_SC);f.g.position.set(-11.2,F,-2.2);f.g.rotation.y=Math.PI/2-.25;sc.add(f.g);idleT={f,t:0,speed:1,seed:1,v:1.2}}
 idleT.f.g.visible=true;idleT.t+=dt;Shop.anim(idleT,dt,false,{wave:idleT.t%14>11.5})}
return{_w:walk,nav:WN,can:wCan,frame,mascots,drink,petCat,walkStart,walkStop,get walking(){return walk.on}}})();
