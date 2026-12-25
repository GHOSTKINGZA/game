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
/* soft toys, sitting: a pear-shaped body, stubby legs with stitched soles, a big head with glossy eyes, blush and a sewn mouth. One mesh per moving part */
const plushM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0});
function mascot(o){const g=grp(o.x,o.y,o.z,o.ry);g.scale.setScalar(o.s);const body=new THREE.Group();g.add(body);const P=Props.put,Sp=new THREE.SphereGeometry(1,Settings.st.q=='low'?14:19,Settings.st.q=='low'?10:13),PI=Math.PI,hx=c=>'#'+new THREE.Color(c).getHexString(),A=hx(o.col),B_=hx(o.col2),dkr='#'+new THREE.Color(o.col).multiplyScalar(.78).getHexString(),ink='#1d1a22',pink='#f2a7ad';
 const el=(b,k,x,y,z,a,c,d,rx=0,ry=0,rz=0)=>P(b,Sp,k,x,y,z,rx,ry,rz,a,c,d),mk=(b,par,x=0,y=0,z=0)=>{const m=new THREE.Mesh(Props.geo(b),plushM);m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);par.add(m);return m},arc=(b,k,x,y,z,r,t,a0,a1)=>P(b,new THREE.TorusGeometry(r,t,6,14,a1-a0).rotateZ(a0),k,x,y,z),cat=o.kind=='cat',bear=o.kind=='coon',pen=o.kind=='peng';
 {const b=Props.bag();P(b,Props.lathe([[0,0],[.34,.01],[.54,.09],[.64,.26],[.65,.46],[.57,.74],[.45,1.0],[.34,1.18],[0,1.26]],30),A,0,0,0);el(b,B_,0,.52,.24,.44,.46,.46);
  [-1,1].forEach(s=>{if(pen){el(b,'#f2a03c',s*.27,.07,.62,.21,.08,.27,0,s*.25);[-.09,0,.09].forEach(q=>el(b,'#d9862a',s*.27+q+s*.05,.07,.85,.05,.05,.06))}else{el(b,A,s*.37,.21,.50,.23,.21,.36,0,s*.28);el(b,B_,s*.455,.22,.80,.165,.165,.07,0,s*.28);el(b,pink,s*.465,.18,.862,.066,.055,.02,0,s*.28);[-.085,0,.085].forEach(q=>el(b,pink,s*.46+q,.29+(q?0:.022),.850,.026,.028,.02,0,s*.28))}});
  if(cat)[.62,.82].forEach(y=>el(b,dkr,0,y,-.50+.1*(y-.6),.30,.045,.10));
  /* scarf with a loose end, and a stitched name badge */
  const sc_={cat:'#2f8f86',coon:'#d8574a',peng:'#e8b53c'}[o.kind],sd='#'+new THREE.Color(sc_).multiplyScalar(.8).getHexString();P(b,new THREE.TorusGeometry(.37,.105,12,30).rotateX(PI/2),sc_,0,1.17,.02,.06,0,0,1,1.05,1);P(b,new THREE.TorusGeometry(.375,.03,8,30).rotateX(PI/2),sd,0,1.20,.02,.06,0,0,1.26,1,1.26);el(b,sc_,.24,.93,.43,.105,.26,.05,-.25,0,.12);[-.05,0,.05].forEach(q=>el(b,sd,.27+q,.68,.51,.017,.05,.017));mk(b,body);
  const t=new THREE.Mesh(new THREE.PlaneGeometry(.40,.16),new THREE.MeshBasicMaterial({transparent:true,map:ctex(200,80,(c,w,h)=>{c.fillStyle='#fff8ec';c.beginPath();c.moveTo(22,4);c.arcTo(w-4,4,w-4,h-4,20);c.arcTo(w-4,h-4,4,h-4,20);c.arcTo(4,h-4,4,4,20);c.arcTo(4,4,w-4,4,20);c.fill();c.strokeStyle=sc_;c.lineWidth=5;c.setLineDash([9,6]);c.strokeRect(12,12,w-24,h-24);c.fillStyle='#4a3428';c.font='700 34px Kanit,"Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.tag,w/2,h/2+3,w-44)})}));t.position.set(-.14,.66,.695);t.rotation.set(-.06,-.10,.05);body.add(t)}
 const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.47,1.03,.06);body.add(a);const b=Props.bag();if(pen){el(b,A,s*.06,-.32,.02,.085,.38,.20,0,0,s*.10);el(b,dkr,s*.10,-.32,.02,.05,.30,.15,0,0,s*.10)}else{el(b,A,s*.03,-.25,.08,.155,.33,.165,-.35,0,s*.12);el(b,B_,s*.06,-.50,.18,.145,.14,.145)}
  if(bear&&s>0){P(b,THREE.HardBox?new THREE.HardBox(.10,.40,.035):new THREE.BoxGeometry(.10,.40,.035),'#2c6b4a',s*.06,-.44,.36,.1,0,.5);[0,1,2].forEach(i=>P(b,new THREE.HardBox(.075,.07,.05),'#20242c',s*.06+(.10-i*.10)*.48,-.44+(i-1)*.105,.365,.1,0,.5))}
  mk(b,a);a.rotation.z=s*.30;return a});
 const head=new THREE.Group();head.position.set(0,1.70,.04);body.add(head);const b=Props.bag();el(b,A,0,.02,0,.70,.60,.58);
 if(cat){el(b,B_,-.115,-.17,.485,.165,.125,.12);el(b,B_,.115,-.17,.485,.165,.125,.12);el(b,B_,0,-.27,.43,.16,.10,.12);[-1,1].forEach(s=>{P(b,Props.lathe([[0,.25],[.045,.225],[.115,.08],[.175,-.10],[.19,-.22],[0,-.24]],18),A,s*.40,.56,-.02,0,0,-s*.38,1,1,.55);P(b,Props.lathe([[0,.15],[.06,.05],[.11,-.12],[0,-.14]],16),pink,s*.395,.535,.065,0,0,-s*.38,1,1,.35);[-.03,.05].forEach((q,i)=>P(b,new THREE.CylinderGeometry(.006,.004,.34,5),'#fff4e2',s*.42,-.18+q,.44,0,s*.5,PI/2+s*(.10-i*.22)))});[-.13,0,.13].forEach(x=>el(b,dkr,x,.50-Math.abs(x)*.25,.32+.02*(x?0:1),.032,.12,.045,-.75,0,x*1.2));
  /* headphones */P(b,new THREE.TorusGeometry(.70,.045,10,34,PI),'#2b303a',0,.05,-.06);[-1,1].forEach(s=>{P(b,new THREE.CylinderGeometry(.20,.20,.13,24).rotateZ(PI/2),'#2b303a',s*.70,.02,-.02);P(b,new THREE.CylinderGeometry(.205,.205,.05,24).rotateZ(PI/2),'#2f8f86',s*.735,.02,-.02)})}
 if(bear){[-1,1].forEach(s=>{el(b,A,s*.46,.47,-.03,.20,.20,.12);el(b,pink,s*.46,.465,.055,.125,.125,.06)});el(b,B_,0,-.17,.43,.255,.19,.19)}
 if(pen){[-1,1].forEach(s=>el(b,B_,s*.19,.0,.275,.32,.38,.325));el(b,B_,0,-.22,.29,.34,.24,.30);P(b,Props.lathe([[0,.17],[.045,.13],[.095,.03],[.10,0],[0,-.01]],16),'#f2a03c',0,-.13,.575,PI/2,0,0,1.15,1,.75);
  /* beanie */P(b,new THREE.SphereGeometry(.635,26,12,0,PI*2,0,PI*.40),'#2f6fc4',0,.06,-.03);P(b,new THREE.TorusGeometry(.60,.075,10,34).rotateX(PI/2),'#f4f1ea',0,.265,-.03);el(b,'#f4f1ea',0,.74,-.03,.13,.13,.13)}
 else{el(b,cat?'#d9788a':ink,0,cat?-.085:-.09,cat?.60:.615,cat?.052:.075,cat?.036:.052,.035);[-1,1].forEach(s=>arc(b,ink,s*.05,-.165,cat?.604:.612,.05,.0085,PI,PI*2))}
 [-1,1].forEach(s=>{el(b,pink,s*.43,-.15,cat||bear?.40:.47,.095,.055,.03,0,s*.75);if(!pen)P(b,new THREE.TorusGeometry(.055,.008,5,12,PI*.8),ink,s*.235,.205,.545,-.3,s*.4,.3)});mk(b,head);
 const eyeM=new THREE.MeshStandardMaterial({color:0x17131b,emissive:o.eye,emissiveIntensity:.2,roughness:.12}),eyes=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.235,.035,pen?.555:.525);e.rotation.y=s*.30;head.add(e);const m=new THREE.Mesh(Sp,eyeM);m.scale.set(.082,.108,.045);e.add(m);const h=Props.bag();el(h,'#ffffff',.026,.042,.040,.028,.034,.012);el(h,'#ffffff',-.028,-.038,.040,.014,.016,.010);const q=new THREE.Mesh(Props.geo(h),new THREE.MeshBasicMaterial({vertexColors:true}));e.add(q);return e});
 if(cat||bear){const tail=new THREE.Group();tail.position.set(0,.25,-.55);body.add(tail);const t=Props.bag();if(cat){for(let i=0;i<9;i++)el(t,i>6?B_:i%3==2?dkr:A,Math.sin(i*.28)*.10,i*.115,-.10-Math.sin(i*.35)*.14,.115-.003*i,.10,.115-.003*i)}else el(t,A,0,0,0,.17,.17,.17);mk(t,tail);o.tail=tail}
 const m={g,body,head,arms,eyes,eyeM,o,hop:0,look:0,base:o.ry,name:o.name,lines:o.lines};g.traverse(x=>x.userData.click=()=>poke(m));clickers.push(g);mascots.push(m);return m}
mascot({x:-7.45,y:TOP,z:2.5,ry:.4,s:.95,kind:'coon',col:0xb99a7c,col2:0xf3e6d3,eye:0x38bdf8,tag:'RAM-RAM',name:'แรมแรม',lines:[['แรมแรมขอเตือน: แรม 2 แท่งให้ใส่ช่อง 2 กับ 4 นะ','Ram-Ram says: two sticks go in slots 2 and 4'],['อย่าลืมเสียบสาย EPS 8 พินด้วยล่ะ','Don\'t forget the 8-pin EPS cable']]});
mascot({x:-6.88,y:TOP,z:-4.4,ry:.25,s:.84,kind:'peng',col:0x3a4a63,col2:0xf8fafc,eye:0xf472b6,tag:'PIXEL',name:'พิกเซล',lines:[['พิกเซลชอบไฟ RGB ที่สุดเลย!','Pixel loves RGB lights!'],['ซิลิโคนแค่เม็ดถั่วก็พอนะ','A pea of thermal paste is enough']]});
const big=mascot({x:-8.55,y:TOP,z:-3.95,ry:.42,s:1.08,kind:'cat',col:0xe99146,col2:0xfcebd2,eye:0x4ade80,tag:'O.C.',name:'โอเวอร์คล็อก',lines:[['โอเวอร์คล็อกเฝ้าร้านตอนกลางคืนเอง','Overclock guards the shop at night'],['เมี้ยว… ประกอบเสร็จแล้วกดเปิดเครื่องสิ','Meow… done? Press power!']]});
const BIG_TURN=[.42,1.15,-.4];let bigTurn=0;   /* it sits on the workbench; at night it has turned round whenever you look again */
function poke(m){m.hop=.7;const night=!!s.dim;
 if(night){m.flare=1.2;if(typeof FX!='undefined'&&FX.hiss){m.o.kind=='cat'?(FX.hiss(),setTimeout(FX.meow,520)):FX.hiss()}else[180,140,110].forEach((f,i)=>tone(f,.18,'sawtooth',.06,i*.08));say2('👀 '+m.name+' จ้องมองคุณในความมืด…','👀 '+(m.name)+' is staring at you in the dark…');
  if(Settings.st.fx){const f=$('flash');if(f){f.className='on';setTimeout(()=>f.className='',120)}}}
 else{[900,1200].forEach((f,i)=>tone(f,.06,'square',.04,i*.07));const l=m.lines[Math.random()*m.lines.length|0];say2('🧸 '+l[0],'🧸 '+l[1])}}

/* ---------- ตู้เย็นเครื่องดื่ม (คลิกเพื่อดื่ม: ขันสกรูเร็วขึ้น) ---------- */
let fridgeOpen=0,drinkCD=0,drinkT=0;
{const g=items.fridge=grp(13.2,F,-7.2,-.5);const body=mat(0xe11d48,{roughness:.35,metalness:.3});B(g,0,1.9,0,2.4,3.8,2.2,body);
 B(g,0,1.9,1.05,2.1,3.5,.1,mat(0x111827));const cans=[0x22c55e,0x3b82f6,0xf59e0b,0xa855f7,0xef4444].map(c=>mat(c)),rack=mat(0xdbe3ea),in_=[];for(let r=0;r<3;r++){in_.push(B(g,0,.8+r*1.05,.36,2,.06,1.36,rack));for(let i=0;i<5;i++){const cn=C(g,-.8+i*.4,1.08+r*1.05,.5,.13,.13,.5,cans[(i+r)%5]);cn.castShadow=false;in_.push(cn)}}weld(g,in_);
 const lightIn=B(g,0,3.55,.5,1.8,.05,1.4,glow(0xeaf6ff));
 const door=new THREE.Group();door.position.set(1.2,0,1.12);g.add(door);const dm=mat(0xe11d48,{roughness:.35,metalness:.3});B(door,-1.2,1.9,.06,2.4,3.8,.14,dm);B(door,-2.2,2.2,.18,.1,1.4,.1,mat(0xd1d5db,{metalness:.8}));
 const lg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),new THREE.MeshBasicMaterial({map:ctex(256,96,(c,w,h)=>{c.fillStyle='#fff';c.font='900 52px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('⚡ VOLT',w/2,h/2)}),transparent:true}));lg.position.set(-1.2,2.9,.14);door.add(lg);
 items.fridge.userData={door,lightIn};g.traverse(x=>x.userData.click=drink);clickers.push(g)}
function drink(){fridgeOpen=2.2;if(drinkCD>0){say2(`🥤 ดื่มไปแล้ว รออีก ${Math.ceil(drinkCD)} วินาที`,`🥤 Already had one — wait ${Math.ceil(drinkCD)}s`);tone(220,.08);return}
 drinkCD=45;drinkT=15;window.screwBoost=Math.max(window.screwBoost||1,1.8);[520,660,880].forEach((f,i)=>tone(f,.08,'square',.05,i*.07));say2('🥤 ซ่า! เครื่องดื่มชูกำลัง ขันสกรูเร็วขึ้น 15 วินาที','🥤 Fizz! Energy drink: faster screws for 15s')}

/* ---------- แมวนอนบนโต๊ะ (ลูบได้) ---------- */
let pet=0;const hearts=[];
{const g=items.cat=grp(8.6,TOP,2.6,-.6);const cush=C(g,0,.08,0,.75,.8,.16,0x7c3aed);cush.castShadow=false;
 const C2=Beasts.loafCat(0x979ca6,0xf6f3ee);C2.g.scale.setScalar(3.5);C2.g.position.y=.14;C2.g.rotation.y=Math.PI/2-.35;g.add(C2.g);
 items.cat.userData={tail:C2.tail,b:C2.b};g.traverse(x=>x.userData.click=petCat);clickers.push(g);
 for(let i=0;i<6;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex(64,64,(c)=>{c.font='48px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('💗',32,36)}),transparent:true,opacity:0,depthWrite:false}));sp.scale.set(.4,.4,1);g.add(sp);hearts.push({sp,t:-1})}}
function petCat(){pet=2.5;hearts.forEach((h,i)=>h.t=i*.18);if(typeof FX!='undefined'&&FX.purr){FX.meow();setTimeout(FX.purr,450)}else{tone(110,.5,'sine',.06)}say2('🐱 ครืดดด… แมวชอบให้ลูบ (โชคดีขึ้นนิดนึง)','🐱 Purrr… the cat enjoys that')}

/* ---------- พัดลมตั้งพื้น ---------- */
let fanOn=true,fanSpin=0;
{const g=items.fan=grp(-19.4,F,2.3,1.2);C(g,0,.1,0,.9,1,.2,0x1f2937);C(g,0,2.2,0,.08,.08,4.2,mat(0xcbd5e1,{metalness:.7}));
 const head=new THREE.Group();head.position.set(0,4.5,0);g.add(head);C(head,0,0,-.3,.3,.3,.6,0x1f2937).rotation.x=Math.PI/2;
 const cage=add(new THREE.TorusGeometry(1.05,.04,6,32),mat(0xcbd5e1,{metalness:.7}),head,0,0,.1);const rotor=new THREE.Group();rotor.position.z=.08;head.add(rotor);
 for(let i=0;i<3;i++){const bl=B(rotor,0,.5,0,.42,.9,.04,mat(0x38bdf8,{transparent:true,opacity:.85}));bl.position.set(Math.sin(i*2.094)*.5,Math.cos(i*2.094)*.5,0);bl.rotation.z=-i*2.094}
 S(rotor,0,0,.05,.15,0x1f2937);items.fan.userData={head,rotor};g.traverse(x=>x.userData.click=()=>{fanOn=!fanOn;tone(fanOn?700:400,.05,'square',.04);say2(fanOn?'🌀 เปิดพัดลม':'🌀 ปิดพัดลม',fanOn?'🌀 Fan on':'🌀 Fan off')});clickers.push(g)}

/* ---------- นาฬิกาแขวน (บอกเวลาในเกม) ---------- */
{const g=items.clock=grp(-14.15,5.2,-11.85);const face=new THREE.Mesh(new THREE.CircleGeometry(1.3,40),new THREE.MeshStandardMaterial({map:ctex(256,256,(c,w)=>{c.fillStyle='#fff';c.beginPath();c.arc(128,128,124,0,7);c.fill();c.lineWidth=14;c.strokeStyle='#111827';c.stroke();
  c.fillStyle='#111827';c.font='bold 28px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;c.fillText(i,128+Math.sin(a)*92,128-Math.cos(a)*92)}c.fillStyle='#b3121f';c.font='bold 18px "Sign Mitr",sans-serif';c.fillText('.COM',128,170)}),roughness:.6}));g.add(face);
 const hand=(len,w,col)=>{const p=new THREE.Group();p.position.z=.03;g.add(p);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,len),new THREE.MeshBasicMaterial({color:col}));m.position.y=len/2-.1;p.add(m);return p};
 items.clock.userData={h:hand(.7,.09,0x111827),m:hand(1.05,.06,0x111827),sec:hand(1.1,.025,0xe11d48)}}

/* ---------- ตู้เซิร์ฟเวอร์ไฟกะพริบ ---------- */
const leds=[];let ledI;const ledC=new THREE.Color();
{const g=items.rack=grp(17.5,F,-9,-.35);B(g,0,3.5,0,2.6,7,2.4,mat(0x111827,{roughness:.4,metalness:.5}));
 const fm=mat(0x1f2937,{metalness:.6}),M4=new THREE.Matrix4();ledI=new THREE.InstancedMesh(new THREE.BoxGeometry(.08,.08,.02),glow(0xffffff),60);ledI.frustumCulled=false;g.add(ledI);
 weld(g,Array.from({length:10},(_,u)=>B(g,0,.8+u*.6,1.21,2.3,.5,.04,fm)));for(let k=0;k<60;k++){ledI.setMatrixAt(k,M4.makeTranslation(-.95+k%6*.14,.8+(k/6|0)*.6,1.24));ledI.setColorAt(k,ledC.setHex(0x22c55e));leds.push({on:null,p:Math.random()*10,sp:1+Math.random()*5})}
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,6.6),new THREE.MeshStandardMaterial({color:0x93c5fd,transparent:true,opacity:.12,metalness:.9,roughness:.05}));gl.position.set(0,3.5,1.27);g.add(gl)}

/* ---------- ป้ายนีออน + โปสเตอร์ + บอร์ดเครื่องมือ + ต้นไม้ ---------- */
const neons=[];
function neon(x,y,z,ry,w,h,txt,col){const p=Props.neonSign(txt,col,w,h);p.position.set(x,y,z);p.rotation.y=ry;sc.add(p);neons.push(p.material);return p}
neon(14.5,5.2,-11.8,0,6,1.5,'LEVEL UP','#f472b6');neon(-21.85,5.9,9,Math.PI/2,6,1.4,'GAME ON','#22d3ee');neon(21.85,5.3,6.2,-Math.PI/2,6,1.4,'OPEN 24/7','#a3e635');
[[-14.15,1.2,'#7c3aed','NIGHT SHIFT','มาสคอตเฝ้าร้าน'],[14.5,1.6,'#0ea5e9','BUILD · BOOT · PLAY','ประกอบเอง ภูมิใจเอง']].forEach(([x,y,col,a,b])=>{const g=grp(x,y,-11.88);B(g,0,0,0,3.4,4.4,.08,mat(0x111111));
 const p=new THREE.Mesh(new THREE.PlaneGeometry(3.1,4.1),new THREE.MeshStandardMaterial({map:ctex(310,410,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,col);gr.addColorStop(1,'#0f172a');c.fillStyle=gr;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<12;i++){c.beginPath();c.arc(Math.random()*w,Math.random()*h*.6,8+Math.random()*30,0,7);c.fill()}
  c.fillStyle='#fff';c.textAlign='center';c.font='900 34px "Sign Mitr",sans-serif';c.fillText(a,w/2,h-120,w-28);c.font='bold 22px "Sign Mitr",sans-serif';c.fillText(b,w/2,h-80);c.font='60px "Sign Mitr",sans-serif';c.fillText(x<0?'🌙':'🛠',w/2,140)}),roughness:.7}));p.position.z=.05;g.add(p)});
[[-12.3,-9.7,'broad','clay',4.4],[11.9,-10.2,'cone','stone',3.6]].forEach(([x,z,k,q,sz])=>{const m=Props.mesh(Props.plantGeo(k,q),{material:Props.matIn});m.position.set(x,F,z);m.scale.setScalar(sz);sc.add(m)})

/* ---------- ประตูกลับหน้าร้าน (ผนังหลังซ้าย) ---------- */
/* a painted door with an arched window you can see the shop through, brass fittings, a trim with a cornice, a mat, and a sign above. One mesh for what stands still, one for the leaf */
{const g=items.door=grp(-18.8,F,-11.85),P=Props.put,R=Props.rbox,PI=Math.PI,La=Props.lathe,Cy=THREE.CylinderGeometry,trim='#ead9bb',trim2='#d3bd97',paint='#2f7d74',deep='#245f59',lite='#3a8f85',brass='#d9ac4f',brass2='#b58732';
 const mk=(b,par)=>{const m=new THREE.Mesh(Props.geo(b),Props.matIn);m.castShadow=m.receiveShadow=true;par.add(m);return m};
 const arch=(w,y0,y1,rev)=>{const s=rev?new THREE.Path():new THREE.Shape(),r=w/2;s.moveTo(-r,y0);s.lineTo(r,y0);s.lineTo(r,y1-r);s.absarc(0,y1-r,r,0,PI,false);s.lineTo(-r,y0);return s},rect=(w,h,rev)=>{const s=rev?new THREE.Path():new THREE.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.lineTo(-w/2,-h/2);return s};
 const cut=(o,i,d,bev=0)=>{o.holes.push(i);return new THREE.ExtrudeGeometry(o,{depth:d-bev*2,bevelEnabled:!!bev,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2,curveSegments:20}).translate(0,0,bev)};
 /* trim, step, mat */
 const b=Props.bag();[-1,1].forEach(e=>{P(b,R(.44,12.95,.42,.08),trim,e*2.64,6.48,.12);P(b,R(.18,11.2,.12,.05),trim2,e*2.64,6.9,.36);P(b,R(.54,1.05,.52,.08),trim,e*2.66,.53,.14)});
 P(b,R(5.76,.62,.46,.08),trim,0,13.08,.14);P(b,R(5.2,.24,.12,.05),trim2,0,13.08,.40);P(b,R(6.0,.20,.66,.07),trim,0,13.47,.20);P(b,new THREE.BoxGeometry(4.9,.10,.5),'#6b4a2e',0,.05,.2);
 P(b,R(4.5,.09,2.1,.04),'#a9814f',0,.045,1.75);P(b,R(4.1,.03,1.7,.012),'#8a6437',0,.095,1.75);[-1,1].forEach(e=>P(b,new THREE.BoxGeometry(4.1,.02,.10),'#e7d3a6',0,.112,1.75+e*.62));
 /* the sign: an enamel board on two brass arms */
 P(b,R(5.9,1.30,.20,.16),deep,0,14.55,.34);[-1,1].forEach(e=>{P(b,new Cy(.06,.06,.45,10),brass2,e*2.3,14.55,.06,PI/2);P(b,new THREE.SphereGeometry(.09,12,8),brass,e*2.72,14.55,.46)});mk(b,g);
 const tx=(w,h,W,H,fn,x,y,z,par)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:ctex(w,h,fn),transparent:true}));m.material.map.anisotropy=4;m.position.set(x,y,z);par.add(m);return m},word=(c,s_,x,y,f,k,w)=>{c.font=f+` ${World.FT}`;c.fillStyle=k;c.textAlign='center';c.textBaseline='middle';c.fillText(s_,x,y,w)};
 tx(768,160,5.6,1.166,(c,w,h)=>{c.strokeStyle='#e8c878';c.lineWidth=5;c.beginPath();c.moveTo(30,8);c.arcTo(w-8,8,w-8,h-8,24);c.arcTo(w-8,h-8,8,h-8,24);c.arcTo(8,h-8,8,8,24);c.arcTo(8,8,w-8,8,24);c.closePath();c.stroke();
  /* a little shop front */c.save();c.translate(92,h/2+2);c.fillStyle='#fff4dc';c.fillRect(-38,-6,76,44);c.fillStyle='#245f59';c.fillRect(-28,6,24,18);c.fillRect(6,6,20,32);for(let i=0;i<5;i++){c.fillStyle=i%2?'#fff4dc':'#e4664f';c.beginPath();c.moveTo(-42+i*16.8,-36);c.lineTo(-25.2+i*16.8,-36);c.lineTo(-25.2+i*16.8,-10);c.arc(-33.6+i*16.8,-10,8.4,0,PI);c.closePath();c.fill()}c.restore();
  word(c,'ไปหน้าร้าน',w/2+48,h*.41,'700 66px','#fff4dc',470);word(c,'To the shop',w/2+48,h*.78,'500 30px','#e8c878',400)},0,14.55,.45,g);
 /* what one sees through the glass, and behind the open door: our shop, warm and out of focus */
 const view=new THREE.Mesh(new THREE.PlaneGeometry(4.9,12.8),new THREE.MeshBasicMaterial({map:ctex(256,672,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);[['#ffe2ac',0],['#ffd08a',.42],['#d99a5a',.66],['#7a4a2c',.70],['#a87044',1]].forEach(([k,p])=>q.addColorStop(p,k));c.fillStyle=q;c.fillRect(0,0,w,h);
  c.fillStyle='#fff3cf';c.fillRect(66,h*.30,124,h*.27);c.fillStyle='#d9483b';c.fillRect(54,h*.27,148,h*.045);c.fillStyle='#bfe0ea';c.fillRect(74,h*.33,50,h*.20);c.fillRect(132,h*.33,50,h*.20);
  for(let r=0;r<5;r++){[0,1].forEach(e=>{const X=e?w-52:0;c.fillStyle='#8a5a34';c.fillRect(X,h*(.24+r*.085),52,6);['#e4664f','#4a86c5','#58a06e','#f0b545'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(X+4+i*12,h*(.24+r*.085)-24,10,24)})})}
  for(let i=0;i<9;i++){const x=16+i*28,y=h*(.13+.018*Math.sin(i*1.6)),G=c.createRadialGradient(x,y,0,x,y,16);G.addColorStop(0,'#fffbe6');G.addColorStop(.35,'#ffe9a8cc');G.addColorStop(1,'#ffe9a800');c.fillStyle=G;c.fillRect(x-16,y-16,32,32)}})}));view.position.set(0,6.42,.02);g.add(view);
 /* the leaf, hinged on the left */
 const hinge=new THREE.Group();hinge.position.set(-2.4,0,.15);g.add(hinge);const d=Props.bag(),X=2.4;{const o=new THREE.Shape();o.moveTo(-2.36,.12);o.lineTo(2.36,.12);o.lineTo(2.36,12.74);o.lineTo(-2.36,12.74);o.lineTo(-2.36,.12);P(d,cut(o,arch(2.96,7.55,11.95,1),.26,.03),paint,X,0,0)}
 P(d,cut(arch(3.52,7.24,12.23),arch(2.90,7.60,11.90,1),.16,.045),trim,X,0,.22);[[.13,4.3,0,9.75],[2.95,.13,0,8.85],[2.95,.13,0,10.35]].forEach(([w,h,x,y])=>P(d,R(w,h,.12,.03),trim,X+x,y,.17));
 [-1.05,1.05].forEach(e=>{P(d,cut(rect(1.80,3.05),rect(1.44,2.69,1),.12,.04),lite,X+e,3.35,.24);P(d,new THREE.BoxGeometry(1.46,2.71,.02),deep,X+e,3.35,.262);P(d,R(1.16,2.41,.12,.05),lite,X+e,3.35,.29)});
 P(d,R(2.7,.92,.08,.07),brass,X-.42,5.95,.29);[-1.22,1.22].forEach(e=>P(d,new THREE.SphereGeometry(.05,10,8),brass2,X-.42+e,5.95,.34,0,0,0,1,1,.6));P(d,R(4.3,.92,.05,.05),brass,X,.80,.28);[-2,2].forEach(e=>[-.3,.3].forEach(q=>P(d,new THREE.SphereGeometry(.045,8,6),brass2,X+e,.80+q,.31,0,0,0,1,1,.6)));
 /* lever on a long plate */P(d,R(.36,1.5,.07,.10),brass,4.32,5.75,.29);P(d,new Cy(.13,.13,.20,16).rotateX(PI/2),brass2,4.32,6.0,.40);P(d,R(1.0,.16,.15,.07),brass,3.95,6.0,.54);P(d,new Cy(.06,.06,.03,12).rotateX(PI/2),'#3a2a12',4.32,5.42,.33);P(d,new THREE.BoxGeometry(.05,.16,.03),'#3a2a12',4.32,5.33,.33);
 [2.2,6.6,11.2].forEach(y=>{P(d,new Cy(.10,.10,.75,12),brass2,.02,y,.27);[-.41,.41].forEach(q=>P(d,new THREE.SphereGeometry(.10,10,8),brass,.02,y+q,.27))});mk(d,hinge);
 tx(384,120,2.3,.72,(c,w,h)=>word(c,'หน้าร้าน',w/2,h/2+3,'700 78px','#4a2f0c',w-24),X-.42,5.95,.335,hinge);
 const shine=tx(128,192,2.9,4.35,(c,w,h)=>{c.fillStyle='rgba(255,255,255,.20)';c.beginPath();c.moveTo(4,h*.94);c.lineTo(w*.52,h*.10);c.lineTo(w*.72,h*.14);c.lineTo(w*.22,h*.94);c.fill();c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(w*.62,h*.94);c.lineTo(w*.95,h*.38);c.lineTo(w*.97,h*.52);c.lineTo(w*.74,h*.94);c.fill()},X,9.74,.10,hinge);shine.renderOrder=1;
 items.door.userData={hinge,open:0,view};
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
function frame(dt,T){const night=!!s.dim;if(window.Den)Den.tick();camKeys(dt);try{idleTick(dt)}catch(e){window._idleErr=String(e&&e.stack||e)}if(walk.on){if(s.view!='bench')walkStop();else walkTick(dt)}
 mascots.forEach((m,i)=>{const g=m.g;
  if(m.hop>0){m.hop-=dt;m.body.position.y=Math.abs(Math.sin(m.hop*14))*.25*m.hop}else m.body.position.y=Math.sin(T*1.6+i)*.015;
  m.arms.forEach((a,k)=>a.rotation.x=m.hop>0?Math.sin(m.hop*20)*.8:Math.sin(T*1.2+i+k)*.06);
  if(m.o.tail)m.o.tail.rotation.z=Math.sin(T*(night?1:2)+i)*.35;
  /* กลางคืน: หันหัวตามกล้อง ตาเรืองแสง */
  let want=0;if(night){v.copy(cam.position);g.worldToLocal(v);want=Math.max(-1.2,Math.min(1.2,Math.atan2(v.x,v.z)))}
  m.look+=(want-m.look)*Math.min(1,dt*(night?.8:3));m.head.rotation.y=m.look;m.head.rotation.z=night?Math.sin(T*.7+i)*.08:Math.sin(T*1.1+i)*.04;
  m.flare=Math.max(0,(m.flare||0)-dt);m.eyeM.emissiveIntensity=(night?1.3+Math.sin(T*3+i)*.3:.15)+m.flare*3});
 /* กะดึก: ตัวส้มแอบหันไปทางอื่นตอนไม่มีใครสังเกต */
 if(night&&!PC.isOpen){if((creepT-=dt)<=0){creepT=14+Math.random()*16;bigTurn=(bigTurn+1)%BIG_TURN.length;big.g.rotation.y=BIG_TURN[bigTurn];if(typeof FX!='undefined'&&FX.meow)FX.meow();else tone(60,.6,'sine',.06)}}
 else if(bigTurn){bigTurn=0;big.g.rotation.y=BIG_TURN[0]}
 /* ตู้เย็น */
 const fu=items.fridge.userData;if(fridgeOpen>0)fridgeOpen-=dt;fu.door.rotation.y+=((fridgeOpen>0?-1.6:0)-fu.door.rotation.y)*Math.min(1,dt*6);fu.lightIn.material.color.setHex(fridgeOpen>0?0xeaf6ff:0x64748b);
 if(drinkCD>0)drinkCD-=dt;if(drinkT>0){drinkT-=dt;if(drinkT<=0&&window.screwBoost===1.8){window.screwBoost=1;say2('🥤 หมดฤทธิ์เครื่องดื่มแล้ว','🥤 The drink wore off')}}
 {const du=items.door.userData;du.view.material.color.setScalar(night?.55:1);const op=(walk.on&&du.near)||performance.now()<(du.until||0);du.hinge.rotation.y+=((op?-1.1:0)-du.hinge.rotation.y)*Math.min(1,dt*5);du.hinge.visible=!walk.on||Math.hypot(cam.position.x+21.2,cam.position.z+11.75)>1.2;if(!walk.on)du.near=false}   /* the walk starts in this doorway: the open door must not hang in front of the camera */
 /* แมว */
 const cu=items.cat.userData;cu.tail.rotation.y=Math.sin(T*(pet>0?6:1.2))*.16;cu.b.scale.y=1+Math.sin(T*(pet>0?3:1.5))*.03;if(pet>0)pet-=dt;
 hearts.forEach((h,i)=>{if(h.t<0)return;h.t+=dt;const k=h.t;h.sp.position.set(Math.sin(k*4+i)*.3,.8+k*.9,0);h.sp.material.opacity=k<1.6?Math.sin(k/1.6*Math.PI):0;if(k>1.6)h.t=-1});
 /* พัดลม */
 const fd=items.fan.userData;fanSpin+=((fanOn?1:0)-fanSpin)*Math.min(1,dt*2);fd.rotor.rotation.z-=dt*22*fanSpin;fd.head.rotation.y=Math.sin(T*.4)*.6*fanSpin;
 /* นาฬิกา */
 const ck=items.clock.userData,hr=(s.clock||8)%12,mn=((s.clock||8)%1)*60;ck.h.rotation.z=-hr/12*Math.PI*2;ck.m.rotation.z=-mn/60*Math.PI*2;ck.sec.rotation.z=-(T%60)/60*Math.PI*2;
 /* ไฟเซิร์ฟเวอร์ + นีออน */
 leds.forEach((l,k)=>{const on=Math.sin(T*l.sp+l.p)>.2;if(on!==l.on){l.on=on;ledI.setColorAt(k,ledC.setHex(on?(l.p>8?0xf59e0b:0x22c55e):0x052e16));ledI.instanceColor.needsUpdate=true}});
 neons.forEach(m=>m.color.setScalar(night?1:.9))}

/* =====================================================================
   เดินในห้องช่าง (POV): ตัวละครขนาดคนจริงเทียบกับโต๊ะ (โต๊ะสูง ~75 ซม.)
   ===================================================================== */
const W_SC=5.4,WN=makeNav({C:.25,X0:-23,Z0:-13,W:184,H:136,LOW:F+1.4,TOP:F+8,R:4});   /* same walk map as the street, at workshop scale */
const walk={on:false,f:null,yaw:0,pitch:-.1,third:false,y:0,vy:0,ph:0,keys:{},drag:null,fov0:null};
function wCan(x,z){const R=1.3;if(x<-21+R||x>21-R||z<-11.85+R||z>19-R)return false;
 if(Math.abs(big.g.position.x-x)<2.2&&Math.abs(big.g.position.z-z)<2.2)return false;
 return !WN.solid(x,z)}
function walkStart(look){if(walk.on)return;if(walk.f){sc.remove(walk.f.g);walk.f=null}WN.build(sc,new Set([big.g,items.door,idleT&&idleT.f.g]),[]);const lk=Object.assign({female:false,skin:0xe0ac84,shirt:0xb3121f,pants:0x222222,hair:0x14100e,acc:1,acc2:1,h:1},look||{},{noModel:1});
 walk.p=null;if(walk.f)sc.remove(walk.f.g);walk.f=(typeof Hero!='undefined'&&Hero.ready&&Hero.make())||Shop.figure(lk);walk.f.g.scale.multiplyScalar(W_SC);walk.f.g.position.set(-18.8,F,-7.2);walk.f.g.traverse(o=>{o.castShadow=true});sc.add(walk.f.g);Ahead.ask([walk.f.g],sc,cam);
 walk.on=true;walk.yaw=Math.PI*.2;walk.pitch=-.12;walk.y=0;walk.vy=0;walk.third=true;walk.fov0=cam.fov;cam.fov=68;cam.updateProjectionMatrix();
 say2('🚶 เดินในห้องช่างได้แล้ว · WASD เดิน · ขยับเมาส์เพื่อหัน · Space กระโดด · V สลับมุมมอง · เดินเข้าประตูเพื่อกลับหน้าร้าน · Esc ไปที่โต๊ะ','🚶 Walk the workshop · WASD · move the mouse to look · Space jump · V switch view · door → shop · Esc → desk');if(typeof ui=='function')ui()}
function walkStop(){if(!walk.on)return;walk.on=false;if(walk.f){sc.remove(walk.f.g);walk.f=null}cam.fov=walk.fov0||40;cam.updateProjectionMatrix();for(const k in walk.keys)delete walk.keys[k];if(typeof ui=='function')ui()}
addEventListener('keydown',e=>{if(!walk.on||s.view!='bench')return;if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName)||PC.isOpen||(typeof Arcade!='undefined'&&Arcade.isOpen))return;
 const k=keyName(e);if(k=='escape'){walkStop();e.stopImmediatePropagation();e.preventDefault();return}
 if(k=='v'){walk.third=!walk.third}else if(k==' '){if(walk.y<=.001)walk.vy=13;tone(330,.08,'triangle',.05)}else if(['w','a','s','d','q','e','shift','c','control','arrowup','arrowdown','arrowleft','arrowright'].includes(k))walk.keys[k]=1;else return;
 e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{delete walk.keys[keyName(e)]},true);addEventListener('blur',()=>{for(const k in walk.keys)delete walk.keys[k]});
cv.addEventListener('pointerdown',e=>{if(walk.on&&s.view=='bench')walk.drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!walk.drag||!walk.on||e.pointerId!==walk.drag.id)return;if(!Aim.free(e))Aim.turn((e.clientX-walk.drag.x)*1.4,(e.clientY-walk.drag.y)*1.35);walk.drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>{if(walk.drag&&walk.drag.id===e.pointerId)walk.drag=null});
const wv=new THREE.Vector3();
const slideW=(P,mx,mz,ok)=>{const x=P.x,z=P.z;if(ok(x+mx,z))P.x+=mx;if(ok(P.x,z+mz))P.z+=mz;const want=Math.hypot(mx,mz),got=Math.hypot(P.x-x,P.z-z);if(got>want*.6)return;   /* blocked: glide round the obstacle instead of sticking to it */
  for(const a of [.6,-.6,1.1,-1.1,1.5,-1.5]){const c=Math.cos(a),s=Math.sin(a),dx=(mx*c-mz*s)*.8,dz=(mx*s+mz*c)*.8;if(ok(x+dx,z+dz)){P.x=x+dx;P.z=z+dz;return}}};
const unstickW=(P,ok,st,dt)=>{if(ok(P.x,P.z)){st.stuckT=0;return}st.stuckT=(st.stuckT||0)+dt;if(st.stuckT<.35)return;st.stuckT=0;for(let r=.25;r<=8;r+=.25)for(let k=0,n=Math.max(8,Math.round(r*16));k<n;k++){const a=k/n*6.2832,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;if(ok(x,z)){P.x=x;P.z=z;return}}};
function walkTick(dt){const f=walk.f,g=f.g,K=walk.keys;if(window.Pad){Pad.show(true,()=>{if(walk.y<=.001)walk.vy=13});Pad.keys(K)}
 const fw=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0),rt=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0);if(K.q)walk.yaw+=dt*1.8;if(K.e)walk.yaw-=dt*1.8;
 const crouch=!!(K.c||K.control),run=!!K.shift&&!crouch;
 if(walk.y<=.05)unstickW(g.position,wCan,walk,dt);   /* never trapped inside furniture */
 let moving=false;if(fw||rt){const sp=(crouch?4:run?19:9)*dt,fx=Math.sin(walk.yaw),fz=Math.cos(walk.yaw),len=Math.hypot(fw,rt),mx=(fx*fw-fz*rt)/len*sp,mz=(fz*fw+fx*rt)/len*sp,x=g.position.x,z=g.position.z;
  slideW(g.position,mx,mz,wCan);moving=Math.hypot(g.position.x-x,g.position.z-z)>sp*.2;walk.dir=Math.atan2(mx,mz);if(walk.third)Aim.follow(walk,walk.dir,dt)}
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
 if(!idleT){const f=(typeof Hero!='undefined'&&Hero.ready&&Hero.make())||Shop.figure({female:false,skin:0xe0ac84,shirt:0xb3121f,pants:0x222222,hair:0x14100e,acc:1,acc2:1,h:1,noModel:1});f.g.scale.multiplyScalar(W_SC);f.g.position.set(-11.2,F,-2.2);f.g.rotation.y=Math.PI/2-.25;sc.add(f.g);Ahead.ask([f.g],sc,cam);idleT={f,t:0,speed:1,seed:1,v:1.2}}
 idleT.f.g.visible=true;idleT.t+=dt;Shop.anim(idleT,dt,false,{wave:idleT.t%14>11.5})}
return{get drink15(){return drinkT},_w:walk,nav:WN,can:wCan,frame,mascots,drink,petCat,walkStart,walkStop,get walking(){return walk.on}}})();
