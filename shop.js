/* shop.js — หน้าร้าน ถนน และลูกค้าที่เดินเข้ามาจริง (หน่วย 1 = 1 เมตร) */
const Shop=(()=>{
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa8d4f5);scene.fog=new THREE.Fog(0xa8d4f5,45,115);
const camera=new THREE.PerspectiveCamera(42,1.5,.1,240);
scene.add(new THREE.HemisphereLight(0xffffff,0x667788,.62));const sun=new THREE.DirectionalLight(0xfff4e0,.5);sun.position.set(5,11,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:35});sun.shadow.bias=-.001;scene.add(sun);
const mt=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.05},o));
const KEEPMATS=[];   /* shopkeeper materials: given a self-light so they aren't black silhouettes in the lit interiors at night */
/* ---------- กลางวัน / กลางคืน ---------- */
const OPEN=8,CLOSE=20,HOUR=30;/* 1 ชั่วโมงในเกม = 30 วินาทีจริง (ร้านเปิด 12 ชม. = 6 นาที) */
if(s.day==null)s.day=1;if(s.clock==null)s.clock=OPEN;if(s.open==null)s.open=true;if(!s.today)s.today={jobs:0,earned:0,lost:0};
const hemi=scene.children.find(o=>o.isHemisphereLight);
const SKY={day:new THREE.Color(0xa8d4f5),dusk:new THREE.Color(0xf29a6b),night:new THREE.Color(0x0c1530)},skyC=new THREE.Color();
const inLights=[[-2.6,3.4,-1.2],[2.6,3.4,.8],[0,3.4,3.2],[0,3.3,-3.6]].map(([x,y,z])=>{const l=new THREE.PointLight(0xffe2b0,0,16,1.4);l.position.set(x,y,z);scene.add(l);const b=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshBasicMaterial({color:0x666655}));b.position.set(x,y,z);scene.add(b);return{l,b}});
const lamps=[-9,-3.2,3.2,9].map(x=>{const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3.4,8),mt(0x2b2f36));pole.position.set(x,1.7,-8.1);scene.add(pole);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.6),mt(0x2b2f36));arm.position.set(x,3.35,-7.85);scene.add(arm);
 const b=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),new THREE.MeshBasicMaterial({color:0x555555}));b.position.set(x,3.25,-7.6);scene.add(b);
 const l=new THREE.PointLight(0xffd59a,0,9,1.6);l.position.set(x,3.1,-7.6);scene.add(l);return{b,l}});
const signC=document.createElement('canvas');signC.width=256;signC.height=96;const signT=new THREE.CanvasTexture(signC);let signState=null;
function drawSign(){const c=signC.getContext('2d'),o=s.open;c.clearRect(0,0,256,96);const g=c.createLinearGradient(0,0,0,96);g.addColorStop(0,'#6b4529');g.addColorStop(1,'#4a2e1a');c.fillStyle=g;c.beginPath();c.roundRect?c.roundRect(4,4,248,88,16):c.rect(4,4,248,88);c.fill();c.lineWidth=5;c.strokeStyle='#d9b24c';c.stroke();
 c.fillStyle=o?'#4ade80':'#f87171';c.shadowColor=c.fillStyle;c.shadowBlur=10;c.beginPath();c.arc(30,34,9,0,7);c.fill();c.beginPath();c.arc(226,34,9,0,7);c.fill();c.shadowBlur=0;
 c.fillStyle='#fff1cf';c.font='bold 38px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o?'OPEN':'CLOSED',128,34);c.fillStyle=o?'#bbf7d0':'#fecaca';c.font='bold 22px sans-serif';c.fillText(o?'เปิดแล้ว':'ปิดแล้ว',128,70);signT.needsUpdate=true;signState=o}
[[-5.14,Math.PI],[-4.86,0]].forEach(([z,ry])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.34),new THREE.MeshBasicMaterial({map:signT,transparent:true}));m.position.set(0,2.55,z);m.rotation.y=ry;scene.add(m)});
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function light(){const h=s.clock%24,dayF=smooth(5.5,8,h)*(1-smooth(17.2,19.6,h)),dusk=Math.max(0,1-Math.abs(h-18.3)/1.4)*(h>15?1:0)+Math.max(0,1-Math.abs(h-6.6)/1.1)*.6;
 skyC.copy(SKY.night).lerp(SKY.day,dayF).lerp(SKY.dusk,Math.min(.75,dusk*.8));scene.background.copy(skyC);scene.fog.color.copy(skyC);
 if(hemi){hemi.intensity=.07+.55*dayF;hemi.color.setRGB(1-.45*(1-dayF),1-.35*(1-dayF),1)}sun.intensity=.5*dayF;sun.color.setRGB(1,.96-.2*dusk,.88-.35*dusk);
 const nightF=1-dayF,inside=s.open?.55+.35*Math.min(1,nightF*1.2):.08+.25*nightF;inLights.forEach(o=>{o.l.intensity=inside;o.b.material.color.setHex(inside>.15?0xfff2cc:0x666655)});
 winMat.emissiveIntensity=nightF*.85;houseMats.forEach(m=>m.emissiveIntensity=nightF*.95);intMats.forEach(m=>m.emissiveIntensity=.4+nightF*.7);KEEPMATS.forEach(m=>m.emissiveIntensity=.12+nightF*.5);if(typeof Hero!='undefined')Hero.mats.forEach(m=>m.emissiveIntensity=.08+nightF*.55);streetLamps(nightF);lamps.forEach(o=>{const on=nightF>.45;o.l.intensity=on?1.1:0;o.b.material.color.setHex(on?0xffe7b0:0x555555)});
 if(signState!==s.open)drawSign();skyUpdate(h,dayF,dusk)}
const hhmm=()=>{const t=s.clock%24,h=Math.floor(t),m=Math.floor((t-h)*60/5)*5;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')};
const isNight=()=>s.clock>=CLOSE;
function closeShop(auto){if(!s.open)return;s.open=false;
 queue().forEach(p=>leave(p,L([p.cu.female?'ร้านปิดแล้ว ไว้พรุ่งนี้มาใหม่นะคะ':'ร้านปิดแล้ว ไว้พรุ่งนี้มาใหม่นะครับ','The shop is closing — see you tomorrow'])));
 tone(523,.2,'sine',.05);tone(392,.3,'sine',.05,.18);
 if(auto&&typeof modal=='function'){const t=s.today;modal(`<h2>🌙 ${L(['ปิดร้าน · จบวันที่ ','Closing · end of day '])}${s.day}</h2><div class="speech">${L(['สรุปวันนี้','Today'])}<br>📦 ${L(['ส่งงาน','Jobs delivered'])}: <b>${t.jobs}</b><br>💰 ${L(['รายได้','Income'])}: <b>${baht(t.earned)}</b><br>😤 ${L(['ลูกค้าที่รอไม่ไหว','Customers lost'])}: <b>${t.lost}</b><br>⭐ ${L(['ดาวสะสม','Stars'])}: <b>${s.rep}</b></div>${s.job&&s.job.mode=='shop'?`<p class="w">${L(['งานที่ค้างบนโต๊ะยังทำต่อได้ เวลาส่งงานจะหยุดนับจนกว่าจะเปิดร้านพรุ่งนี้','You can keep building tonight — the deadline is paused until tomorrow'])}</p>`:''}<div class="center"><button class="go" onclick="unmodal();Shop.newDay()">☀ ${L(['เริ่มวันใหม่','Start the next day'])}</button> <button onclick="unmodal()">🌙 ${L(['ดูร้านตอนกลางคืน','Stay for the night'])}</button></div>`)}
 else toast('🔒 '+L(['ปิดร้านแล้ว — ลูกค้าใหม่จะไม่เข้ามา','Shop closed — no new customers']));if(typeof ui=='function')ui()}
function newDay(){s.day++;s.clock=OPEN;s.open=true;s.today={jobs:0,earned:0,lost:0};tCust=10+Math.random()*15;toast('☀ '+L(['เช้าวันที่ ','Day '])+s.day+L([' — เปิดร้านแล้ว!',' — the shop is open!']));chime();if(typeof save=='function')save();if(typeof ui=='function')ui()}
function toggleOpen(){if(s.open)closeShop(false);else if(isNight()||s.clock<OPEN)newDay();else{s.open=true;tCust=10+Math.random()*10;toast('🔓 '+L(['เปิดร้านแล้ว','Shop opened']));chime();ui()}}
const add=(m,x,y,z,par=scene)=>{m.position.set(x,y,z);par.add(m);return m};
const box=(x,y,z,w,h,d,c,par=scene,cast=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c=='number'?mt(c):c);m.castShadow=cast;m.receiveShadow=true;return add(m,x,y,z,par)};
const plane=(x,y,z,w,h,m,ry=0,rx=0)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.rotation.set(rx,ry,0,'YXZ');p.receiveShadow=true;return add(p,x,y,z)};
/* nicer in-shop sign: walnut plate, brass frame, cream lettering, rivets */
const plate=(t,size)=>(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a3a22');g.addColorStop(.5,'#6b4529');g.addColorStop(1,'#4a2e1a');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.strokeStyle='rgba(20,8,2,.28)';c.lineWidth=1.2;for(let i=0;i<26;i++){const y=Math.random()*h;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+Math.random()*6-3,w*.7,y+Math.random()*6-3,w,y);c.stroke()}
 const m=Math.max(6,h*.07),bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#f3d98b');bg.addColorStop(.5,'#b98a2e');bg.addColorStop(1,'#f3d98b');c.strokeStyle=bg;c.lineWidth=Math.max(4,h*.04);c.beginPath();c.roundRect?c.roundRect(m,m,w-m*2,h-m*2,h*.12):c.rect(m,m,w-m*2,h-m*2);c.stroke();
 c.fillStyle='#e8c66a';[[m*2.2,h/2],[w-m*2.2,h/2]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,h*.045,0,7);c.fill()});
 c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle='#fff1cf';c.textAlign='center';c.textBaseline='middle';c.font=`bold ${size}px ${World.FT}`;c.fillText(t,w/2,h/2+2)};
const sign=(x,y,z,w,h,ry,draw,cw=1024,ch=160)=>plane(x,y,z,w,h,new THREE.MeshBasicMaterial({map:tex(cw,ch,draw),transparent:true}),ry);
const text=(bg,fg,t,size,sub)=>(c,w,h)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=`bold ${size}px ${World.FT}`;c.fillText(t,w/2,sub?h*.38:h/2);if(sub){c.font=`bold ${size*.45}px ${World.FT}`;c.fillText(sub,w/2,h*.77)}};
const rep=(t,x,y)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t};
const glass=new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.14,roughness:.05,metalness:.3,side:THREE.DoubleSide,depthWrite:false});
const showRings=[];
/* ---------- นอกร้าน ---------- */
plane(0,-.08,0,160,160,mt(0x6d7076),0,-Math.PI/2);
plane(0,0,-6.5,70,3,mt(0xffffff,{map:rep(tex(256,256,(c,w)=>{c.fillStyle='#8f9096';c.fillRect(0,0,w,w);c.fillStyle='#bcbdc2';for(let i=0;i<2;i++)for(let j=0;j<2;j++)c.fillRect(i*128+3,j*128+3,122,122)}),47,2)}),0,-Math.PI/2);
plane(0,-.04,-11.5,70,7,mt(0xffffff,{map:rep(tex(512,256,(c,w,h)=>{c.fillStyle='#3a3c42';c.fillRect(0,0,w,h);for(let i=0;i<2500;i++){c.fillStyle=i%2?'#46484f':'#303237';c.fillRect((i*97)%w,(i*53+i*i%31)%h,2,2)}c.fillStyle='#f4d35e';c.fillRect(60,124,280,9);c.fillStyle='#ddd';c.fillRect(0,6,w,5);c.fillRect(0,245,w,5)}),14,1)}),0,-Math.PI/2);
plane(0,0,-16.2,70,2.4,mt(0xaeb0b6),0,-Math.PI/2);
const facade=(base,win,label,lc)=>tex(256,320,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let i=0;i<4;i++){c.fillStyle=(r*3+i*5)%7<2?'#ffe9a8':win;c.fillRect(18+i*59,18+r*55,42,36)}c.fillStyle=lc;c.fillRect(0,240,w,34);c.fillStyle='#fff';c.font=`bold 24px ${World.FT}`;c.textAlign='center';c.fillText(label,w/2,265);c.fillStyle='#2b3440';c.fillRect(20,280,90,40);c.fillRect(146,280,90,40)});
/* ================= สภาพแวดล้อมรอบร้าน: ตึกแถว ท้องฟ้า เมฆ ต้นไม้ เสาไฟ ป้ายโฆษณา โปรโมชั่น สัตว์ ================= */
const RR=(a,b)=>a+Math.random()*(b-a),PICK=a=>a[(Math.random()*a.length)|0];
const OCC=[];function occ(fn){const n=scene.children.length,r=fn(),mats=new Set(),meshes=[];scene.children.slice(n).forEach(o=>o.traverse(m=>{if(m.isMesh){meshes.push(m);(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>x&&mats.add(x))}}));const e={meshes,mats:[...mats].map(m=>({m,o:m.opacity,t:!!m.transparent})),f:1,want:1};meshes.forEach(m=>m.userData.occ=e);OCC.push(e);return r}
/* --- ตึกแถว --- */
function houseTex(o){const W=256,H=24+96*o.floors,wins=[];let gy0=0;
 const map=tex(W,H,(c,w,h)=>{c.fillStyle=o.base;c.fillRect(0,0,w,h);
  for(let i=0;i<420;i++){c.fillStyle=`rgba(0,0,0,${Math.random()*.06})`;c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*5,3+Math.random()*14)}
  c.fillStyle=o.trim;c.fillRect(0,0,w,16);
  for(let f=0;f<o.floors-1;f++){const y=24+f*96;c.fillStyle=o.trim;c.fillRect(0,y+88,w,6);
   for(let i=0;i<o.win;i++){const cw=(w-24)/o.win,ww=cw-16,x=12+i*cw+8,lit=Math.random()<.22;
    c.fillStyle='#2b2f36';c.fillRect(x-3,y+8,ww+6,66);wins.push([x,y+11,ww,60]);const g=c.createLinearGradient(0,y+10,0,y+72);g.addColorStop(0,lit?'#ffe7a8':'#b4d0e4');g.addColorStop(1,lit?'#d9973f':'#4e6f8a');c.fillStyle=g;c.fillRect(x,y+11,ww,60);
    if(Math.random()<.65){c.fillStyle=PICK(['rgba(245,240,225,.9)','rgba(220,200,170,.9)','rgba(190,210,230,.9)']);c.fillRect(x,y+11,ww,8+Math.random()*36)}
    c.fillStyle='#2b2f36';c.fillRect(x+ww/2-1.5,y+11,3,60);
    if(o.balcony){c.fillStyle='rgba(35,38,45,.95)';c.fillRect(x-7,y+62,ww+14,4);for(let k=x-7;k<x+ww+7;k+=6)c.fillRect(k,y+66,2,12);c.fillRect(x-7,y+77,ww+14,3);
     if(Math.random()<.4){c.fillStyle=PICK(['#3b8f3e','#2f7d32','#5aa64a']);for(let k=0;k<4;k++){c.beginPath();c.arc(x+6+k*(ww/4),y+60,5,0,7);c.fill()}}}}}
  const gy=24+(o.floors-1)*96;gy0=gy;c.fillStyle=o.shopCol;c.fillRect(0,gy,w,24);c.fillStyle='#fff';c.font=`bold 17px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(o.shop,w/2,gy+13);
  if(o.open){const dp=Math.round(W*.56/o.w);c.clearRect(10,gy+26,w-20,h-gy-26);c.fillStyle='rgba(170,205,230,.14)';c.fillRect(10,gy+26,w-20,h-gy-26);c.clearRect(w/2-dp,gy+26,dp*2,h-gy-26);
   c.fillStyle='#2b2f36';c.fillRect(8,gy+24,w-16,5);c.fillRect(8,gy+24,5,h-gy-24);c.fillRect(w-13,gy+24,5,h-gy-24);c.fillRect(w/2-dp-4,gy+24,4,h-gy-24);c.fillRect(w/2+dp,gy+24,4,h-gy-24);
   c.fillRect(12,h-8,w/2-dp-14,8);c.fillRect(w/2+dp+2,h-8,w/2-dp-14,8);c.fillStyle='rgba(255,255,255,.18)';for(const xx of [30,w-60])c.fillRect(xx,gy+34,10,h-gy-48)}
  else if(o.shutter){c.fillStyle='#a3a9b1';c.fillRect(10,gy+26,w-20,h-gy-26);c.fillStyle='#7d838c';for(let y=gy+28;y<h;y+=5)c.fillRect(10,y,w-20,2)}
  else{c.fillStyle='#1f2a36';c.fillRect(10,gy+26,w-20,h-gy-26);const g=c.createLinearGradient(0,gy+30,0,h);g.addColorStop(0,'rgba(255,236,190,.75)');g.addColorStop(1,'rgba(255,210,150,.35)');c.fillStyle=g;c.fillRect(16,gy+32,w-32,h-gy-40);c.fillStyle='#2b2f36';c.fillRect(w/2-2,gy+26,4,h-gy-26);
   c.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<5;k++)c.fillRect(24+k*44,h-34,30,22)}});
 const emi=tex(W,H,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);wins.forEach(([x,y,ww,hh])=>{if(Math.random()<.55){c.fillStyle=PICK(['#ffc56b','#ffd79a','#cfe6ff','#ffe2b8','#ffb86b']);c.fillRect(x,y,ww,hh);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x,y,ww,hh*(.15+Math.random()*.4));c.fillStyle='rgba(0,0,0,.6)';c.fillRect(x+ww/2-1.5,y,3,hh)}});
  c.fillStyle=o.shopCol;c.fillRect(0,gy0,w,24);c.fillStyle='#fff';c.font=`bold 17px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(o.shop,w/2,gy0+13);
  if(!o.open&&!o.shutter){c.fillStyle='#d8a060';c.fillRect(16,gy0+32,w-32,h-gy0-40)}});
 return{map,emi}}
/* ---------- ข้างในตึก: พื้น ผนัง เพดาน ไฟ และเฟอร์นิเจอร์ตามประเภทร้าน ---------- */
const houseMats=[],intMats=[],ZONES=[],KEEPERS=[];
const imt=(c,o={})=>{const m=mt(c,Object.assign({emissive:c,emissiveIntensity:.22},o));intMats.push(m);return m};
function interior(x,fz,w,ID,GH,face,type){const g=new THREE.Group(),sgn=face<0?1:-1,zone={g,x,w,fz,face,id:ID,gh:GH,door:.55,obst:[],type};ZONES.push(zone);
 g.position.set(x,0,fz);g.rotation.y=face<0?0:Math.PI;scene.add(g);
 const B=(lx,ly,lz,bw,bh,bd,m,ob)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),typeof m=='number'?imt(m):m);me.position.set(lx,ly,lz);me.receiveShadow=true;g.add(me);if(ob)zone.obst.push([x+sgn*lx,fz+sgn*lz,bw/2,bd/2]);return me};
 const P=(lx,ly,lz,pw,ph,m,ry=0,rx=0)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),m);me.position.set(lx,ly,lz);me.rotation.set(rx,ry,0,'YXZ');g.add(me);return me};
 const T=type||'',hw=w/2-.08,floorC={'ร้านกาแฟ':0x8a5a3b,'ร้านเบเกอรี่':0xc99a6b,'ร้านทอง':0x7a1515,'ธนาคาร':0x9aa4b1,'คลินิก':0xdfe7ea,'ร้านยา':0xe6ece9}[T]||0xb9a58c;
 const wallC={'ร้านกาแฟ':0xe8d8c0,'ร้านทอง':0xb3121f,'ร้านยา':0xeaf5ef,'คลินิก':0xf2f7f9,'มินิมาร์ท':0xf5f5f0,'ร้านเสื้อผ้า':0xf5e9f0,'ก๋วยเตี๋ยว':0xf2dfb5}[T]||0xeee6d8;
 P(0,.012,ID/2,w-.1,ID,imt(floorC,{roughness:.7}),0,-Math.PI/2);P(0,GH-.04,ID/2,w-.1,ID,imt(0xf4f1ea),0,Math.PI/2);
 const wm=imt(wallC);P(-hw,GH/2,ID/2,ID,GH,wm,Math.PI/2);P(hw,GH/2,ID/2,ID,GH,wm,-Math.PI/2);P(0,GH/2,ID-.03,w,GH,wm,Math.PI);
 const lampM=new THREE.MeshBasicMaterial({color:0xfff3d6});[-w/4,w/4].forEach(lx=>{B(lx,GH-.08,ID*.35,1,.05,.22,lampM);B(lx,GH-.08,ID*.75,1,.05,.22,lampM)});
 const wood=0x8b5a2b,dark=0x2b2f36,steel=0xb8bec7,col=()=>PICK([0xef4444,0x3b82f6,0x22c55e,0xf59e0b,0xa855f7,0x14b8a6,0xf472b6,0xffffff]);
 const counter=(lx,lz,cw,c1=wood,top=0xd9c7a8)=>{B(lx,.5,lz,cw,1,.6,c1,1);B(lx,1.03,lz,cw+.08,.06,.68,top)};
 const shelfWall=(lx,lz,len,along,rows=4,hgt=2)=>{const sw=along=='z'?.45:len,sd=along=='z'?len:.45;B(lx,hgt/2,lz,sw,hgt,sd,0xd9dce2,1);
  for(let r=0;r<rows;r++){const y=.3+r*(hgt-.3)/rows;for(let i=0;i<len/.32-1;i++){const o=-len/2+.25+i*.32,bh=.18+Math.random()*.14;along=='z'?B(lx+(lx<0?.08:-.08),y+bh/2,lz+o,.3,bh,.24,col()):B(lx+o,y+bh/2,lz+(lz>ID/2?-.08:.08),.24,bh,.3,col())}}};
 const table=(lx,lz,round=1,n=2)=>{const top=round?new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.05,18),imt(0xf5f0e6)):null;if(top){top.position.set(lx,.75,lz);g.add(top)}else B(lx,.75,lz,.9,.05,.6,0xf5f0e6);B(lx,.37,lz,.07,.74,.07,dark);zone.obst.push([x+sgn*lx,fz+sgn*lz,.45,.45]);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,cx=lx+Math.cos(a)*.62,cz=lz+Math.sin(a)*.62;B(cx,.45,cz,.36,.05,.36,PICK([0xc0392b,0x2c3e50,0x16a085,0xd35400]));B(cx,.22,cz,.05,.44,.05,dark);B(cx+Math.cos(a)*.16,.68,cz+Math.sin(a)*.16,Math.abs(Math.sin(a))*.3+.05,.45,Math.abs(Math.cos(a))*.3+.05,dark)}};
 const board=(lz,txt,bg,fg)=>{const m=new THREE.MeshBasicMaterial({map:tex(256,96,(c,w2,h2)=>{c.fillStyle=bg;c.fillRect(0,0,w2,h2);c.fillStyle=fg;c.font=`bold 34px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w2/2,h2/2)})});P(0,GH-.55,lz,1.8,.62,m,Math.PI)};
 let keeper=[0,ID-.36];   /* behind the counter (counters sit around ID-1), not inside it */
 if(/กาแฟ|เบเกอรี่/.test(T)){counter(.6,ID-.9,2.6);B(1.4,1.25,ID-.9,.5,.4,.4,0x9aa0a8);B(-.2,1.2,ID-.9,.9,.3,.5,new THREE.MeshStandardMaterial({color:0xffe0b0,transparent:true,opacity:.5,emissive:0xffc070,emissiveIntensity:.4}));
  for(let i=0;i<5;i++)B(-.6+i*.25,1.12,ID-.9,.14,.1,.14,PICK([0xc68642,0xf4d19b,0x8b4513,0xf472b6]));keeper=[.6,ID-.3];board(ID-.06,T.includes('กาแฟ')?'☕ MENU':'🥐 BAKERY','#3b2a20','#ffe8c2');table(-1.7,1.2,1,3);table(1.6,1.1,1,2);B(-hw+.25,1.2,ID-1.2,.4,.08,1.6,wood)}
 else if(/ยา|คลินิก/.test(T)){if(T.includes('ยา')){shelfWall(-hw+.25,ID/2,ID-.6,'z',5);shelfWall(hw-.25,ID/2,ID-.6,'z',5);counter(0,ID-1.0,2.4,0xffffff,0x9ee6c0)}else{counter(1.3,ID-1.0,1.8,0xffffff,0x7dd3fc);for(let i=0;i<4;i++){B(-2.1+i*.55,.45,1.0,.45,.06,.45,0x38bdf8);B(-2.1+i*.55,.7,1.2,.45,.5,.06,0x38bdf8)}zone.obst.push([x+sgn*-1.3,fz+sgn*1.1,1.2,.35]);keeper=[1.3,ID-.36]}
  const cr=new THREE.MeshBasicMaterial({color:0x16a34a});P(0,GH-.6,ID-.06,.5,.16,cr,Math.PI);P(0,GH-.6,ID-.06,.16,.5,cr,Math.PI)}
 else if(/มินิมาร์ท/.test(T)){shelfWall(-1.1,ID/2-.2,2.0,'z',4,1.6);shelfWall(.6,ID/2-.2,2.0,'z',4,1.6);B(0,1,ID-.35,w-1.2,2,.5,0xe5e7eb,1);
  const gl=new THREE.MeshStandardMaterial({color:0xdbeafe,emissive:0xbfe3ff,emissiveIntensity:.6,transparent:true,opacity:.55});for(let i=0;i<5;i++){B(-1.9+i*.95,1.05,ID-.09,.85,1.7,.03,gl);for(let r=0;r<4;r++)B(-1.9+i*.95,.4+r*.42,ID-.25,.7,.25,.12,col())}
  counter(hw-.9,1.0,1.2,0x1f2937,0x60a5fa);keeper=[hw-.9,1.6]}
 else if(/ก๋วยเตี๋ยว/.test(T)){B(-1.6,.55,.9,1.4,1.1,.7,steel,1);B(-1.6,1.35,.9,1.4,.5,.7,new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.35}));B(-2.0,1.2,.9,.35,.3,.35,0xd1d5db);B(-1.2,1.2,.9,.35,.3,.35,0xd1d5db);
  table(.6,1.4,0,4);table(1.6,ID-1.1,0,4);table(-.6,ID-1.1,0,4);board(ID-.06,'🍜 ก๋วยเตี๋ยว 50.-','#b91c1c','#fff7ed');keeper=[-1.6,1.55]}
 else if(/ซ่อมมือถือ|ถ่ายเอกสาร/.test(T)){const gl=new THREE.MeshStandardMaterial({color:0xe0f2fe,transparent:true,opacity:.4});B(0,.5,ID-1.3,3.2,1,.6,gl,1);B(0,1.02,ID-1.3,3.3,.04,.66,0xe5e7eb);
  for(let i=0;i<8;i++)B(-1.4+i*.4,.6,ID-1.3,.16,.3,.02,new THREE.MeshBasicMaterial({color:PICK([0x111827,0x60a5fa,0xf472b6,0x22c55e])}));
  if(T.includes('ถ่าย')){[-1.9,1.9].forEach(lx=>{B(lx,.6,1.2,.9,1.2,.7,0xe5e7eb,1);B(lx,1.25,1.2,.9,.1,.7,0x6b7280)})}else for(let r=0;r<3;r++)for(let i=0;i<7;i++)B(-1.8+i*.6,1.1+r*.45,ID-.08,.28,.4,.04,new THREE.MeshBasicMaterial({color:PICK([0x111827,0x1e293b,0x334155]),}));
  board(ID-.06,T.includes('ถ่าย')?'COPY · PRINT':'📱 FIX PHONE','#1e3a8a','#e0f2fe');keeper=[0,ID-.75]}
 else if(/หนังสือ/.test(T)){shelfWall(-hw+.25,ID/2,ID-.4,'z',5,2.2);shelfWall(hw-.25,ID/2,ID-.4,'z',5,2.2);shelfWall(0,ID-.3,w-1.4,'x',5,2.2);B(0,.4,1.4,1.4,.8,.8,wood,1);for(let i=0;i<6;i++)B(-.5+i*.2,.86,1.4,.16,.1,.24,col());keeper=[1.6,1.5]}
 else if(/ธนาคาร/.test(T)){counter(0,ID-1.1,w-1.2,0x334155,0xe2e8f0);for(let i=-2;i<=2;i++)B(i*1.05,1.4,ID-1.1,.04,.7,.6,new THREE.MeshStandardMaterial({color:0xe0f2fe,transparent:true,opacity:.4}));
  for(let i=0;i<4;i++){B(-1.8+i*.6,.45,1.0,.5,.06,.5,0x1d4ed8);B(-1.8+i*.6,.7,.78,.5,.5,.06,0x1d4ed8)}zone.obst.push([x+sgn*-.9,fz+sgn*.95,1.2,.35]);board(ID-.06,'Q 0042  →  3','#0f172a','#22d3ee')}
 else if(/ทอง/.test(T)){const gl=new THREE.MeshStandardMaterial({color:0xfff7d6,transparent:true,opacity:.35}),gold=new THREE.MeshStandardMaterial({color:0xffcc33,emissive:0xffaa00,emissiveIntensity:.5,metalness:.8,roughness:.25});
  [[0,ID-1.1,3.6,.6],[-hw+.5,ID/2-.2,.6,2.2],[hw-.5,ID/2-.2,.6,2.2]].forEach(([lx,lz,cw,cd])=>{B(lx,.45,lz,cw,.9,cd,0x7f1d1d,1);B(lx,1.0,lz,cw,.2,cd,gl);for(let i=0;i<6;i++)B(lx+(cw>1?-cw/2+.3+i*.6:0),.96,lz+(cw>1?0:-cd/2+.2+i*.36),.12,.06,.12,gold)});board(ID-.06,'ร้านทอง 96.5%','#7f1d1d','#ffd36b')}
 else if(/เสื้อผ้า/.test(T)){[[-1.4,1.3],[1.4,1.3],[0,2.6]].forEach(([lx,lz])=>{B(lx,1.45,lz,1.3,.04,.04,steel);B(lx-.6,.72,lz,.04,1.44,.04,steel);B(lx+.6,.72,lz,.04,1.44,.04,steel);zone.obst.push([x+sgn*lx,fz+sgn*lz,.7,.3]);
   for(let i=0;i<6;i++){const sh=B(lx-.5+i*.2,1.08,lz,.05,.7,.5,col());sh.rotation.y=.1}});B(hw-.05,1.1,2,.04,1.8,.8,new THREE.MeshStandardMaterial({color:0xcfe8ff,metalness:.9,roughness:.05}));counter(-1.6,ID-.9,1.4,0xf5f5f5,0xf9a8d4);keeper=[-1.6,ID-.3]}
 else{counter(0,ID-1,2.4);shelfWall(-hw+.25,ID/2,ID-.6,'z',4)}
 zone.keeper=keeper;return zone}

const HOUSES=[['#e9dcc6','#9c6b3d','ร้านกาแฟ','#7a4a2a'],['#cfe0e8','#2f6f8f','ร้านยา','#1f8a4c'],['#e6dff2','#6c4fa3','มินิมาร์ท','#c0392b'],['#f0dca8','#b9770e','ก๋วยเตี๋ยว','#b9770e'],['#d7e8d1','#3f7d4a','ซ่อมมือถือ','#2a6fdb'],
 ['#f1d4d4','#a33b3b','ร้านหนังสือ','#6c3483'],['#d9e3e2','#47606b','ธนาคาร','#34495e'],['#efe4cf','#8a6d3b','ร้านเบเกอรี่','#a04000'],['#dce3ef','#3a4f7a','ร้านถ่ายเอกสาร','#1b4f72'],['#f3e6d0','#9a5b2e','ร้านทอง','#b8860b'],
 ['#e0e6d6','#5b7a3a','คลินิก','#16a085'],['#ece0e8','#7b3f6e','ร้านเสื้อผ้า','#c0397a']];
function house(x,z,w,d,floors,face,o){const h=floors*3.1+.5,side=mt(0x8d867d,{roughness:.95});
 const shutter=!o.noInt&&o.shop!='ร้านยา'&&Math.random()<.12,open=!shutter&&!o.noInt,GH=96*h/(24+96*floors),ID=Math.min(4,d-1.5),fz=z+face*(d/2+.015);
 if(open){box(x,(h+GH)/2,z,w,h-GH,d,side,scene,false);box(x,GH/2,z-face*ID/2,w,GH,d-ID,side,scene,false);interior(x,fz-face*.012,w,ID,GH,face,o.shop)}else box(x,h/2,z,w,h,d,side,scene,false);
 const HT=houseTex(Object.assign({floors,win:w>7?4:3,balcony:Math.random()<.6,shutter,open,w},o)),hm=mt(0xffffff,{map:HT.map,emissive:0xffffff,emissiveMap:HT.emi,emissiveIntensity:0,transparent:open,roughness:.85,side:open?THREE.DoubleSide:THREE.FrontSide});houseMats.push(hm);   /* DoubleSide: จากข้างในร้านจะเห็นประตู/กรอบหน้าต่างด้วย */
 plane(x,h/2,fz,w,h,hm,face<0?Math.PI:0);
 box(x,h+.2,fz-face*.08,w+.1,.4,.16,mt(new THREE.Color(o.trim).getHex()),scene,false);
 const aw=new THREE.Mesh(new THREE.BoxGeometry(w-.4,.05,.9),mt(new THREE.Color(o.shopCol).getHex(),{roughness:.7}));aw.rotation.x=face*-.3;add(aw,x,3.05,fz+face*.42);
 for(let f=1;f<floors;f++)if(Math.random()<.55)box(x+RR(-w/3,w/3),f*3.1+.55,fz+face*.17,.72,.46,.32,0xdfe3e8,scene,false);
 if(Math.random()<.6){const tk=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.9,14),mt(PICK([0x3b82c4,0x9aa0a8,0xd4d8dc])));tk.position.set(x+RR(-w/3,w/3),h+.45,z);scene.add(tk)}
 return h}
let hi=0;const nextH=()=>{const h=HOUSES[(hi++)%HOUSES.length];return{base:h[0],trim:h[1],shop:h[2],shopCol:h[3]}};
const sideH={};
[[-9.15,4],[9.15,3],[-15.2,3],[15.2,4],[-21.25,5],[21.25,3],[-27.3,3],[27.3,4]].forEach(([x,fl])=>{sideH[x]=occ(()=>house(x,-.5,6,9,fl,-1,Object.assign(nextH(),{noInt:x==-9.15})))});
const oppH={};for(let i=0;i<10;i++){const x=-27+i*6;oppH[x]=occ(()=>house(x,-21,6,6,3+((i*7)%3),1,nextH()))}
/* เมืองไกลๆ (ตึกสูงเป็นฉากหลัง) */
{const wt=tex(64,128,(c,w,h)=>{c.fillStyle='#7d8a99';c.fillRect(0,0,w,h);for(let y=4;y<h;y+=10)for(let x=4;x<w;x+=10){c.fillStyle=Math.random()<.2?'#f6e3a8':'#4f5f72';c.fillRect(x,y,6,6)}});wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
 const tower=(x,z,w,h)=>occ(()=>{const t=wt.clone();t.needsUpdate=true;t.repeat.set(w/3,h/6);box(x,h/2,z,w,h,w,mt(0xffffff,{map:t,roughness:.6,metalness:.2}),scene,false)});
 for(let i=0;i<12;i++)tower(-50+i*9+RR(-2,2),-40-RR(0,8),RR(6,10),RR(16,34));
 for(let i=0;i<9;i++)tower(-44+i*11+RR(-2,2),20+RR(0,10),RR(7,11),RR(18,38))}
/* --- ท้องฟ้า ดวงอาทิตย์ ดวงจันทร์ เมฆ --- */
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(0x3d8ad8)},bot:{value:new THREE.Color(0xcfe6f7)}},
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float t=clamp(vP.y*1.5+.05,0.,1.);gl_FragColor=vec4(mix(bot,top,pow(t,.75)),1.);}'});
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(110,32,16),skyMat);skyDome.renderOrder=-2;scene.add(skyDome);
const glowTex=(inner,outer)=>tex(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,inner);g.addColorStop(.22,inner);g.addColorStop(.3,outer);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
const sunSp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('#fffbe6','rgba(255,236,170,.55)'),fog:false,depthWrite:false,transparent:true}));sunSp.scale.set(18,18,1);scene.add(sunSp);
const moonSp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#f4f1e6');g.addColorStop(.25,'#e9e5d6');g.addColorStop(.32,'rgba(200,210,255,.25)');g.addColorStop(1,'rgba(200,210,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w);c.fillStyle='rgba(160,160,150,.35)';[[54,56,5],[72,70,4],[60,76,3]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()})}),fog:false,depthWrite:false,transparent:true}));moonSp.scale.set(12,12,1);scene.add(moonSp);
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...Array(600)].flatMap(()=>{const a=Math.random()*6.28,e=RR(.15,1.4);return[Math.cos(a)*Math.cos(e)*100,Math.sin(e)*100,Math.sin(a)*Math.cos(e)*100]}),3)),new THREE.PointsMaterial({color:0xffffff,size:.5,fog:false,transparent:true,opacity:0,depthWrite:false}));scene.add(stars);
const cloudTex=tex(256,128,(c,w,h)=>{for(let i=0;i<14;i++){const x=RR(40,216),y=RR(50,90),r=RR(22,42),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const s2=c.createLinearGradient(0,60,0,110);s2.addColorStop(0,'rgba(0,0,0,0)');s2.addColorStop(1,'rgba(120,130,150,.25)');c.globalCompositeOperation='source-atop';c.fillStyle=s2;c.fillRect(0,0,w,h)});
const cloudMat=new THREE.SpriteMaterial({map:cloudTex,fog:false,depthWrite:false,transparent:true,opacity:.95});
const clouds=[...Array(18)].map((_,i)=>{const sp=new THREE.Sprite(cloudMat);const a=i<11?RR(.3,2.8):Math.random()*6.28,r=RR(45,85);sp.position.set(Math.cos(a)*r*1.3,RR(16,34),Math.sin(a)*r);const k=RR(14,30);sp.scale.set(k,k*.45,1);sp.userData.v=RR(.4,1.1);scene.add(sp);return sp});
function skyUpdate(h,dayF,dusk){const top=skyMat.uniforms.top.value,bot=skyMat.uniforms.bot.value;
 top.setHex(0x0a1430).lerp(new THREE.Color(0x3d8ad8),dayF);bot.setHex(0x1a2648).lerp(new THREE.Color(0xcfe6f7),dayF).lerp(new THREE.Color(0xf4a268),Math.min(.85,dusk));
 const a=(h-6)/12*Math.PI,sv=new THREE.Vector3(Math.cos(a)*-62,Math.sin(a)*30+4,62);sunSp.position.copy(sv);sunSp.visible=sv.y>-4;sunSp.material.color.setRGB(1,1-.25*dusk,1-.5*dusk);
 sun.position.copy(sv).normalize().multiplyScalar(14);if(sun.position.y<2)sun.position.y=2;
 const mh=((h+6)%24),ma=(mh-6)/12*Math.PI;moonSp.position.set(Math.cos(ma)*-62,Math.sin(ma)*28+6,62);moonSp.visible=dayF<.5&&moonSp.position.y>0;
 stars.material.opacity=Math.max(0,.9-dayF*1.6);cloudMat.color.setRGB(.25+.75*dayF+.1*dusk,.27+.73*dayF-.05*dusk,.35+.65*dayF-.15*dusk);cloudMat.opacity=.55+.4*dayF;
 if(scene.fog)scene.fog.color.copy(bot)}
/* --- ต้นไม้ใบจริงขึ้น --- */
const leafTex=tex(128,128,(c,w,h)=>{c.fillStyle='#2f5f27';c.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=Math.random()*w,y=Math.random()*h,r=2.5+Math.random()*5.5;c.fillStyle=`hsl(${92+Math.random()*34},${42+Math.random()*28}%,${20+Math.random()*30}%)`;c.beginPath();c.ellipse(x,y,r,r*.5,Math.random()*3.14,0,7);c.fill();c.strokeStyle='rgba(20,40,15,.35)';c.lineWidth=.6;c.beginPath();c.moveTo(x-r*.8,y);c.lineTo(x+r*.8,y);c.stroke()}});
leafTex.wrapS=leafTex.wrapT=THREE.RepeatWrapping;
const barkTex=tex(64,128,(c,w,h)=>{c.fillStyle='#5a4130';c.fillRect(0,0,w,h);for(let i=0;i<70;i++){c.strokeStyle=`rgba(${Math.random()<.5?'30,20,12':'120,95,70'},.6)`;c.lineWidth=1+Math.random()*2;const x=Math.random()*w;c.beginPath();c.moveTo(x,0);c.lineTo(x+RR(-6,6),h);c.stroke()}});
const trees=[];
function blob(r){const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position,s1=Math.random()*10;
 for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=1+.16*Math.sin(x*6.3/r+s1)*Math.cos(z*5.1/r+y*3.7/r)+.08*Math.sin(y*11/r+s1);p.setXYZ(k,x*f,y*f*.85,z*f)}g.computeVertexNormals();return g}
/* ต้นไม้สไตล์การ์ตูน: ลำต้นบิดโคนบาน รากแผ่ กิ่งโค้ง พุ่มใบเป็นแผ่นซ้อน (ขอบหยัก) ฐานหิน+หญ้า · มีลมพัดใบไหว และใบไม้ร่วง */
const leafPadGeo=(()=>{const g=new THREE.SphereGeometry(1,22,12,0,Math.PI*2,0,Math.PI*.62),p=g.attributes.position,col=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),edge=Math.max(0,.45-y)/.45;
  const sc=1+Math.sin(a*9)*.09*edge;p.setXYZ(i,x*sc,y-edge*(.12+Math.max(0,Math.sin(a*9))*.14),z*sc);
  const k=Math.min(1,Math.max(0,(y+.2)/1.1));col.push(.32+.38*k,.58+.3*k,.14+.1*k)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g})();
const fallLeafGeo=new THREE.PlaneGeometry(.12,.08);
function tree(x,z,s=1){const g=new THREE.Group(),bark=new THREE.MeshStandardMaterial({map:barkTex,color:0xb08a6a,roughness:.95}),sway=new THREE.Group();g.add(sway);
 /* ลำต้น: lathe โคนบาน แล้วบิดเกลียวตามความสูง */
 const prof=[[.42,0],[.3,.12],[.22,.4],[.19,.9],[.18,1.5],[.2,2.0],[.26,2.35],[.2,2.5]].map(([r,y])=>new THREE.Vector2(r*s,y*s));
 const tg=new THREE.LatheGeometry(prof,14),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const y=tp.getY(i),tw=y/s*.9,xx=tp.getX(i),zz=tp.getZ(i),bend=Math.sin(y/s*1.6)*.12*s;tp.setXYZ(i,xx*Math.cos(tw)-zz*Math.sin(tw)+bend,y,xx*Math.sin(tw)+zz*Math.cos(tw))}tg.computeVertexNormals();
 const trunk=new THREE.Mesh(tg,bark);trunk.castShadow=true;sway.add(trunk);
 for(let i=0;i<5;i++){const a=i*1.26+Math.random()*.4,r=new THREE.Mesh(new THREE.ConeGeometry(.11*s,.75*s,7),bark);r.position.set(Math.cos(a)*.34*s,.1*s,Math.sin(a)*.34*s);r.rotation.set(Math.sin(a)*1.25,0,-Math.cos(a)*1.25);sway.add(r)}
 const crown=new THREE.Group();crown.position.y=2.45*s;sway.add(crown);const pads=[];
 const layout=[[0,.95,0,1.05],[.95,.35,.2,.78],[-.9,.4,-.25,.8],[.15,.3,.95,.72],[-.25,.25,-.95,.74],[.62,.85,-.55,.62],[-.6,.9,.55,.6]];
 layout.forEach(([px,py,pz,r],i)=>{const sc=r*s,
   dv=new THREE.Vector3(px,py+.25,pz).multiplyScalar(s),len=dv.length(),br=new THREE.Mesh(new THREE.CylinderGeometry(.045*s,.1*s,len,6),bark);br.position.set(dv.x/2,dv.y/2-.25*s,dv.z/2);br.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.clone().normalize());br.castShadow=true;if(i)crown.add(br);
   const pad=new THREE.Group();pad.position.set(px*s,py*s,pz*s);crown.add(pad);
   const m=new THREE.Mesh(leafPadGeo,new THREE.MeshStandardMaterial({vertexColors:true,color:PICK([0xffffff,0xf0ffe0,0xe6f7d0]),roughness:.8}));m.scale.set(sc*1.25,sc*.62,sc*1.25);m.castShadow=true;pad.add(m);
   const m2=m.clone();m2.scale.set(sc*.85,sc*.5,sc*.85);m2.position.y=sc*.22;pad.add(m2);pads.push({pad,ph:Math.random()*6,amp:.04+Math.random()*.04})});
 /* ฐานหิน + หญ้า */
 const grass=new THREE.Mesh(new THREE.CircleGeometry(.72*s,20),mt(0x6dbb3c,{roughness:1}));grass.rotation.x=-Math.PI/2;grass.position.y=.05;g.add(grass);
 const stoneM=mt(0xa8a39a,{roughness:.9});for(let i=0;i<11;i++){const a=i/11*Math.PI*2,st=new THREE.Mesh(new THREE.DodecahedronGeometry(.13*s*(0.8+Math.random()*.5),0),stoneM);st.position.set(Math.cos(a)*.78*s,.05,Math.sin(a)*.78*s);st.scale.y=.55;st.rotation.set(Math.random(),Math.random()*3,0);st.castShadow=true;g.add(st)}
 for(let i=0;i<7;i++){const a=Math.random()*6.28,r=.3+Math.random()*.35,t=new THREE.Mesh(new THREE.ConeGeometry(.04*s,.22*s,4),mt(0x7fd14a));t.position.set(Math.cos(a)*r*s,.13*s,Math.sin(a)*r*s);g.add(t)}
 /* ใบไม้ร่วง */
 const leaves=[];for(let i=0;i<4;i++){const lm=new THREE.Mesh(fallLeafGeo,new THREE.MeshStandardMaterial({color:PICK([0x8bc34a,0xc0ca33,0xffb74d]),side:THREE.DoubleSide,roughness:.9}));lm.visible=false;g.add(lm);leaves.push({m:lm,t:-Math.random()*8})}
 add(g,x,0,z);trees.push({crown,sway,pads,leaves,s,ph:Math.random()*6});return g}
[[-13.4,-7.6,1.05],[13.4,-7.6,1],[-19.6,-7.6,1.15],[19.6,-7.6,1.1],[-25,-16.6,1.2],[-19,-16.6,1],[19.5,-16.6,1.1],[25.5,-16.6,1.2]].forEach(([x,z,s])=>occ(()=>tree(x,z,s)));
/* --- เสาไฟฟ้า + สายไฟ --- */
const conc=mt(0xb9b4aa,{roughness:.95}),wireM=mt(0x15161a,{roughness:.8});
function pole(x,z){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.11,.17,9,8),conc);p.position.y=4.5;p.castShadow=true;g.add(p);
 [7.9,7.2].forEach(y=>box(0,y,0,.12,.12,1.7,conc,g));[-.75,-.25,.25,.75].forEach(dz=>box(0,8.0,dz,.07,.14,.07,0xe8e8e8,g,false));
 add(g,x,0,z);return g}
function wire(a,b,sag){const m=a.clone().lerp(b,.5);m.y-=sag;const cv=new THREE.QuadraticBezierCurve3(a,m,b);const t=new THREE.Mesh(new THREE.TubeGeometry(cv,24,.018,4,false),wireM);scene.add(t)}
const PX=[-28,-16.5,16.5,28],near=-8.35,far=-15.6;
PX.forEach(x=>pole(x,near));[-22,-6,10,26].forEach(x=>pole(x,far));
{const top=(x,z,dz,y=8.0)=>new THREE.Vector3(x,y,z+dz);
 for(let i=0;i<PX.length-1;i++)[-.75,-.25,.25,.75].forEach((dz,k)=>wire(top(PX[i],near,dz),top(PX[i+1],near,dz),.35+k*.12+(PX[i+1]-PX[i])*.02));
 [-22,-6,10,26].forEach((x,i,a)=>{if(i<a.length-1)[-.5,.5].forEach(dz=>wire(top(x,far,dz),top(a[i+1],far,dz),.5))});
 wire(top(-16.5,near,.75,7.2),top(-6,far,-.75,7.2),.6);wire(top(16.5,near,.75,7.2),top(10,far,-.75,7.2),.6);
 /* สายพันกันเป็นขด + หม้อแปลง */
 for(let k=0;k<6;k++)wire(top(-16.5,near,RR(-.6,.6),RR(6.6,7.4)),top(16.5,near,RR(-.6,.6),RR(6.6,7.4)),RR(.8,1.6));
 const tf=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.9,12),mt(0x7d838c,{roughness:.6}));tf.position.set(16.5,6.4,near+.4);scene.add(tf)}
/* --- ป้ายโฆษณา --- */
function billboard(x,y,z,w,h,ry,draw){const g=new THREE.Group();const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(512,Math.round(512*h/w),draw)}));panel.position.y=h/2+1.2;g.add(panel);
 box(0,h/2+1.2,-.08,w+.25,h+.25,.12,0x2b2f36,g,false);[-w/3,w/3].forEach(dx=>box(dx,.6,-.2,.14,1.4,.14,0x3a3d45,g,false));box(0,1.15,-.25,w,.06,.5,0x3a3d45,g,false);
 g.position.set(x,y,z);g.rotation.y=ry;scene.add(g)}
const billboard0=billboard;
occ(()=>billboard(15.2,sideH[15.2],-1.5,6.4,3,Math.PI,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2b0a5c');g.addColorStop(1,'#7c3aed');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<9;i++)c.fillRect(i*64,0,30,h);c.fillStyle='#22d3ee';c.font=`bold 64px ${World.FT}`;c.textAlign='left';c.fillText('NOVA X9',24,90);c.fillStyle='#fff';c.font=`bold 30px ${World.FT}`;c.fillText('การ์ดจอรุ่นใหม่ แรงขึ้น 2 เท่า',26,140);
 c.fillStyle='#facc15';c.font=`bold 34px ${World.FT}`;c.fillText('เริ่ม 12,900.-',26,196);c.fillStyle='#111827';c.fillRect(330,70,160,90);c.fillStyle='#374151';[0,1].forEach(i=>{c.beginPath();c.arc(375+i*72,115,30,0,7);c.fill()});c.strokeStyle='#22d3ee';c.lineWidth=3;c.strokeRect(330,70,160,90)}));
occ(()=>billboard(-15,oppH[-15],-21.5,7,3.2,0,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#f97316');g.addColorStop(1,'#facc15');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='#fff';c.font=`bold 66px ${World.FT}`;c.textAlign='center';c.fillText('ZAPNET',w/2,82);c.font=`bold 32px ${World.FT}`;c.fillText('เน็ตบ้าน 1 Gbps · เล่นเกมลื่น',w/2,132);c.fillStyle='#1f2937';c.fillRect(w/2-120,152,240,54);c.fillStyle='#facc15';c.font=`bold 36px ${World.FT}`;c.fillText('599.- /เดือน',w/2,192)}));
occ(()=>billboard(9,oppH[9],-21.5,6,2.8,0,(c,w,h)=>{c.fillStyle='#b3121f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`bold 80px ${World.FT}`;c.textAlign='center';c.fillText('.COM',w/2,96);c.font=`bold 30px ${World.FT}`;c.fillText('ประกอบคอมตามงบ ฝั่งตรงข้ามนี่เอง!',w/2,146);c.fillStyle='#facc15';c.font=`bold 34px ${World.FT}`;c.fillText('ลด 10% ทั้งร้าน',w/2,196)}));
/* --- โปรโมชั่นหน้าร้าน --- */
{const af=new THREE.Group(),chalk=tex(256,340,(c,w,h)=>{c.fillStyle='#6b4a2b';c.fillRect(0,0,w,h);c.fillStyle='#1f2a24';c.fillRect(12,12,w-24,h-24);c.textAlign='center';
  c.fillStyle='#fde047';c.font=`bold 30px ${World.FT}`;c.fillText('โปรวันนี้!',w/2,52);c.fillStyle='#fff';c.font=`22px ${World.FT}`;
  ['🖥 ประกอบฟรี ไม่มีค่าแรง','💸 ลด 10% ครบ 30,000','🎮 ทดลองเล่นเกมได้','🛠 ตรวจเช็กเครื่องฟรี'].forEach((t,i)=>c.fillText(t,w/2,104+i*46));c.fillStyle='#f472b6';c.font=`bold 24px ${World.FT}`;c.fillText('.COM ♥',w/2,h-34)});
 [-1,1].forEach(sg=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.62,.95),mt(0xffffff,{map:chalk,roughness:.9,side:THREE.DoubleSide}));p.position.set(0,.47,sg*.17);p.rotation.x=sg*-.33;p.rotation.y=sg<0?Math.PI:0;af.add(p)});
 af.position.set(-4.4,0,-5.6);scene.add(af)}
const flags=[];
[[-5.6,-5.55,'#dc2626','โปร!'],[5.6,-5.55,'#f59e0b','SALE']].forEach(([x,z,col,t])=>{const g=new THREE.Group();box(0,1.35,0,.04,2.7,.04,0x9aa0a8,g,false);
 const ft=tex(96,320,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(0,0,14,h);c.fillStyle='#fff';c.font=`bold 44px ${World.FT}`;c.textAlign='center';[...t].forEach((ch,i)=>c.fillText(ch,w/2,70+i*58))});
 const geo=new THREE.PlaneGeometry(.5,1.9,6,1);const f=new THREE.Mesh(geo,mt(0xffffff,{map:ft,side:THREE.DoubleSide,roughness:.8}));f.position.set(.27,1.65,0);f.rotation.y=Math.PI;g.add(f);
 g.position.set(x,0,z);scene.add(g);flags.push({geo,base:Float32Array.from(geo.attributes.position.array),ph:Math.random()*6})});
/* balloons are tied to a sandbag on the pavement (outside, under the awning edge) so they no longer float against the awning/window */
const balloons=[];[[-2.55,-5.95],[2.55,-5.95]].forEach(([x,z])=>{const bag=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.2,12),mt(0x6b5b4b,{roughness:.95}));bag.position.set(x,.1,z);bag.castShadow=true;scene.add(bag);
 [0xff4d6d,0xffd166,0x4fd1c5].forEach((col,i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),mt(col,{roughness:.3,metalness:.1}));b.scale.y=1.18;const y=1.55+i*.18,bx=x+(i-1)*.22;b.position.set(bx,y,z);scene.add(b);
  const a=new THREE.Vector3(x,.2,z),e=new THREE.Vector3(bx,y-.2,z),d=e.clone().sub(a),st=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,d.length(),4),mt(0xffffff));st.position.copy(a).addScaledVector(d,.5);st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());scene.add(st);balloons.push({b,y,ph:Math.random()*6})})});
/* --- สัตว์: หมา แมว นกพิราบ ฝูงนก --- */
function legMesh(w,h,m){const p=new THREE.Group(),l=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),m);l.position.y=-h/2;l.castShadow=true;p.add(l);return p}
function dog(col,col2){const g=new THREE.Group(),m=mt(col,{roughness:.9}),m2=mt(col2,{roughness:.9});
 const body=new THREE.Mesh(new THREE.BoxGeometry(.24,.24,.58),m);body.position.y=.42;body.castShadow=true;g.add(body);
 const belly=new THREE.Mesh(new THREE.BoxGeometry(.2,.08,.42),m2);belly.position.set(0,.31,0);g.add(belly);
 const head=new THREE.Group();head.position.set(0,.6,.33);g.add(head);const hm=new THREE.Mesh(new THREE.BoxGeometry(.22,.2,.22),m);hm.castShadow=true;head.add(hm);
 const sn=new THREE.Mesh(new THREE.BoxGeometry(.12,.1,.14),m2);sn.position.set(0,-.04,.15);head.add(sn);const nose=new THREE.Mesh(new THREE.BoxGeometry(.05,.04,.03),mt(0x111111));nose.position.set(0,-.01,.23);head.add(nose);
 [-1,1].forEach(sg=>{const e=new THREE.Mesh(new THREE.BoxGeometry(.06,.12,.04),m);e.position.set(sg*.09,.12,-.02);e.rotation.z=sg*.3;head.add(e);const ey=new THREE.Mesh(new THREE.SphereGeometry(.018,6,4),mt(0x111111));ey.position.set(sg*.055,.03,.112);head.add(ey)});
 const tail=new THREE.Group();tail.position.set(0,.5,-.29);g.add(tail);const tm=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.24),m);tm.position.z=-.1;tm.rotation.x=.6;tail.add(tm);
 const legs=[[-.08,.2],[.08,.2],[-.08,-.2],[.08,-.2]].map(([x,z])=>{const l=legMesh(.07,.32,m);l.position.set(x,.32,z);g.add(l);return l});
 return{g,head,tail,legs,body}}
function cat(col){const g=new THREE.Group(),m=mt(col,{roughness:.95});
 const body=new THREE.Mesh(new THREE.BoxGeometry(.15,.15,.36),m);body.position.y=.24;body.castShadow=true;g.add(body);
 const head=new THREE.Group();head.position.set(0,.34,.2);g.add(head);head.add(new THREE.Mesh(new THREE.BoxGeometry(.15,.13,.13),m));
 [-1,1].forEach(sg=>{const e=new THREE.Mesh(new THREE.ConeGeometry(.035,.07,4),m);e.position.set(sg*.045,.09,0);head.add(e);const ey=new THREE.Mesh(new THREE.SphereGeometry(.014,6,4),mt(0x9acd32,{emissive:0x334400}));ey.position.set(sg*.035,.015,.066);head.add(ey)});
 const tail=new THREE.Group();tail.position.set(0,.28,-.18);g.add(tail);const tm=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,.3,6),m);tm.position.y=.15;tail.add(tm);tail.rotation.x=-.5;
 const legs=[[-.05,.12],[.05,.12],[-.05,-.12],[.05,-.12]].map(([x,z])=>{const l=legMesh(.045,.17,m);l.position.set(x,.17,z);g.add(l);return l});
 return{g,head,tail,legs,body}}
function bird(col,sz=1){const g=new THREE.Group(),m=mt(col,{roughness:.8});const b=new THREE.Mesh(new THREE.SphereGeometry(.07*sz,8,6),m);b.scale.set(1,.9,1.5);g.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.045*sz,8,6),m);h.position.set(0,.06*sz,.09*sz);g.add(h);const bk=new THREE.Mesh(new THREE.ConeGeometry(.012*sz,.04*sz,4),mt(0xe0a030));bk.rotation.x=Math.PI/2;bk.position.set(0,.055*sz,.14*sz);g.add(bk);
 const wings=[-1,1].map(sg=>{const w=new THREE.Group();w.position.set(sg*.05*sz,.02,0);const p=new THREE.Mesh(new THREE.PlaneGeometry(.18*sz,.1*sz),mt(col,{side:THREE.DoubleSide}));p.position.x=sg*.09*sz;p.rotation.x=-Math.PI/2;w.add(p);g.add(w);return w});
 return{g,h,wings}}
const animals=[];
function walker(o,kind,y0,z,speed){o.g.position.set(RR(-14,14),0,z);scene.add(o.g);animals.push({o,kind,z,dir:Math.random()<.5?1:-1,speed,t:Math.random()*5,state:'walk',timer:RR(4,9),ph:0});}
walker(dog(0xc68642,0xf2e0c4),'dog',0,-7.05,1.1);walker(dog(0x2b2b2b,0xe8e8e8),'dog',0,-6.85,.9);
walker(cat(0xe08a3a),'cat',0,-6.05,.45);
const pigeons=[...Array(5)].map((_,i)=>{const o=bird(PICK([0x7d8592,0x8e96a3,0x6b7280]));o.g.position.set(RR(3,8),.06,RR(-7.4,-6.4));o.g.rotation.y=Math.random()*6;scene.add(o.g);return{o,state:'peck',t:Math.random()*3,home:o.g.position.clone(),v:new THREE.Vector3()}});
const flock=[...Array(7)].map((_,i)=>{const o=bird(0x2d3436,1.6);scene.add(o.g);return{o,off:new THREE.Vector3(-Math.abs(i-3)*1.2,RR(-.3,.3),(i-3)*1.1),ph:Math.random()*6}});
let flockX=-70,flockWait=4;
function envTick(dt,T){
 for(const c of clouds){c.position.x+=c.userData.v*dt;if(c.position.x>90)c.position.x=-90}
 /* ลม: ลำต้นโยกเบา ๆ พุ่มใบแต่ละแผ่นไหวคนละจังหวะ + ลมกระโชกเป็นช่วง ๆ ใบไม้ร่วงหมุนลงพื้น */
 const gust=.6+.4*Math.max(0,Math.sin(T*.23))*Math.sin(T*1.7);
 for(const t of trees){const w=Math.sin(T*.9+t.ph)*gust;t.sway.rotation.z=w*.025;t.sway.rotation.x=Math.cos(T*.7+t.ph)*.015*gust;
  if(t.pads)t.pads.forEach(p=>{p.pad.rotation.z=Math.sin(T*2.1+p.ph)*p.amp*gust;p.pad.rotation.x=Math.cos(T*1.7+p.ph*1.3)*p.amp*.8*gust;p.pad.position.y+=(Math.sin(T*2.4+p.ph)*.0012*gust);const sc=1+Math.sin(T*1.3+p.ph)*.015;p.pad.scale.set(sc,1/sc,sc)});
  if(t.leaves)t.leaves.forEach(l=>{l.t+=dt;if(l.t<0)return;const m=l.m;if(!m.visible){m.visible=true;const a=Math.random()*6.28,r=Math.random()*1.1*t.s;m.position.set(Math.cos(a)*r,2.6*t.s,Math.sin(a)*r);l.vx=(Math.random()-.3)*.6}
   m.position.y-=dt*.55;m.position.x+=Math.sin(l.t*3+t.ph)*dt*.5+l.vx*dt*gust;m.rotation.set(l.t*2.3,l.t*1.7,Math.sin(l.t*4)*.8);if(m.position.y<.06){m.visible=false;l.t=-(3+Math.random()*9)}})}
 for(const f of flags){const p=f.geo.attributes.position,b=f.base;for(let k=0;k<p.count;k++){const x=b[k*3],y=b[k*3+1];p.setZ(k,Math.sin(T*4+f.ph+x*9+y*1.5)*.05*(x+.25)*2)}p.needsUpdate=true}
 DANCE.draw(T);
 for(const bl of balloons){bl.b.position.y=bl.y+Math.sin(T*1.3+bl.ph)*.025;bl.b.rotation.z=Math.sin(T*.9+bl.ph)*.15}
 for(const a of animals){const g=a.o.g;a.t+=dt;a.timer-=dt;
  if(a.timer<=0){if(a.state=='walk'){a.state=Math.random()<.5?'sit':'sniff';a.timer=RR(2,5)}else{a.state='walk';a.timer=RR(5,11);if(Math.random()<.35)a.dir*=-1}}
  const lim=a.kind=='cat'?7.5:22;if(g.position.x>lim)a.dir=-1;if(g.position.x<-lim)a.dir=1;
  const walking=a.state=='walk',sp=walking?a.speed:0;g.position.x+=a.dir*sp*dt;g.position.z+=(a.z-g.position.z)*dt;
  const ry=a.dir>0?Math.PI/2:-Math.PI/2;let d=ry-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*5);
  a.ph+=dt*sp*(a.kind=='cat'?14:11);const sw=walking?Math.sin(a.ph)*.6:0;const L=a.o.legs;
  L[0].rotation.x=sw;L[3].rotation.x=sw;L[1].rotation.x=-sw;L[2].rotation.x=-sw;
  const sit=a.state=='sit';a.o.body.rotation.x+=((sit?-.35:0)-a.o.body.rotation.x)*Math.min(1,dt*5);if(sit){L[2].rotation.x=L[3].rotation.x=-1.2}
  a.o.head.rotation.x=a.state=='sniff'?.5+Math.sin(T*9)*.08:Math.sin(T*1.5+a.t)*.05;a.o.head.rotation.y=walking?0:Math.sin(T*.7+a.t)*.5;
  a.o.tail.rotation.y=Math.sin(T*(a.kind=='dog'?14:2))*(a.kind=='dog'?.6:.3);g.position.y=walking?Math.abs(Math.sin(a.ph))*.02:0}
 for(const pg of pigeons){const g=pg.o.g;pg.t-=dt;
  const near=people.some(p=>!p.gone&&Math.hypot(p.f.g.position.x-g.position.x,p.f.g.position.z-g.position.z)<1.3)||animals.some(a=>a.kind=='dog'&&Math.hypot(a.o.g.position.x-g.position.x,a.o.g.position.z-g.position.z)<1.2);
  if(pg.state=='peck'){pg.o.h.position.y=.06+Math.max(0,Math.sin(T*7+pg.t*3))*-.05;pg.o.wings.forEach(w=>w.rotation.z=0);if(pg.t<0){g.rotation.y+=RR(-1,1);pg.t=RR(1,3);g.position.x+=Math.sin(g.rotation.y)*.15;g.position.z+=Math.cos(g.rotation.y)*.15}
   if(near){pg.state='fly';pg.t=RR(2.5,4);pg.v.set(RR(-2,2),RR(2.5,3.5),RR(-2,-.6))}}
  else{g.position.addScaledVector(pg.v,dt);pg.v.y-=dt*1.4;if(g.position.z>-6.2){g.position.z=-6.2;pg.v.z=-Math.abs(pg.v.z)-.5}g.position.x=Math.max(-20,Math.min(20,g.position.x));pg.o.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(T*30)*.9);g.rotation.y=Math.atan2(pg.v.x,pg.v.z);
   if(pg.t<0&&g.position.y<.1){g.position.y=.06;g.position.x=Math.max(-20,Math.min(20,g.position.x));g.position.z=Math.max(-7.6,Math.min(-6.2,g.position.z));pg.state='peck';pg.t=RR(1,3)}
   if(g.position.y<.06){g.position.y=.06;pg.v.y=Math.max(pg.v.y,0);pg.v.multiplyScalar(.9)}}}
 if((flockWait-=dt)<=0){flockX+=dt*7;const y=17+Math.sin(T*.3)*1.5;flock.forEach(f=>{f.o.g.position.set(flockX+f.off.x,y+f.off.y,26+f.off.z);f.o.g.rotation.y=Math.PI/2;f.o.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(T*9+f.ph)*.8);f.o.g.visible=true});
  if(flockX>75){flockX=-75;flockWait=RR(12,25);flock.forEach(f=>f.o.g.visible=false)}}}

/* ตึก ต้นไม้ ป้าย ที่บังระหว่างกล้องกับร้าน จะค่อย ๆ จางลง */
const occRay=new THREE.Raycaster(),occAll=()=>OCC.flatMap(e=>e.meshes);let occT=0,occList=null;
function fadeOpp(dt){occList=occList||occAll();if(pov)OCC.forEach(e=>e.want=1);else if((occT-=dt)<=0){occT=.12;OCC.forEach(e=>e.want=1);
  const t=new THREE.Vector3(...cur.t),cp=camera.position;
  [[0,0,0],[2.2,0,0],[-2.2,0,0],[0,1.6,0],[0,-.6,0]].forEach(([dx,dy,dz])=>{const p=t.clone().add(new THREE.Vector3(dx,dy,dz)),dir=p.clone().sub(cp),len=dir.length();occRay.set(cp,dir.normalize());occRay.far=len-.3;
   occRay.intersectObjects(occList,false).forEach(h=>{const e=h.object.userData.occ;if(e)e.want=.13})})}
 OCC.forEach(e=>{const nf=e.f+(e.want-e.f)*Math.min(1,dt*6);if(Math.abs(nf-e.f)<.002&&Math.abs(e.want-e.f)<.002)return;e.f=Math.abs(e.want-nf)<.005?e.want:nf;const f=e.f;
  e.mats.forEach(x=>{const tr=f<.995||x.t;if(tr!==x.m.transparent){x.m.transparent=tr;x.m.needsUpdate=true}x.m.opacity=x.o*f;x.m.depthWrite=f>.95})})}
/* รถวิ่งผ่าน */
/* รถยนต์: ตัวถังโค้งจาก ExtrudeGeometry + กระจก + ล้อแม็ก + ไฟหน้า/ท้าย */
function carMesh(col){const g=new THREE.Group(),paint=mt(col,{roughness:.32,metalness:.55}),glassM=mt(0x1b2a3a,{roughness:.08,metalness:.85}),tire=mt(0x151515,{roughness:.9}),rim=mt(0xd8dde3,{roughness:.25,metalness:.9}),trimM=mt(0x222428,{roughness:.6});
 const ext=(pts,depth,m,bev=.06)=>{const sh=new THREE.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();const geo=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:8});geo.translate(0,0,-depth/2);const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
 ext([[-1.3,.28],[1.3,.28],[1.36,.48],[1.28,.7],[.62,.78],[-1.0,.8],[-1.32,.72],[-1.38,.45]],1.1,paint);                 /* ตัวถังล่าง */
 ext([[.6,.78],[.18,1.18],[-.7,1.2],[-1.02,.8]],1.0,glassM,.04);                                                           /* ห้องโดยสาร (กระจก) */
 ext([[.16,1.17],[-.68,1.19],[-.66,1.24],[.12,1.22]],1.02,paint,.03);                                                       /* หลังคา */
 [[.15,.0],[-.28,0]].forEach(([x])=>{const pl=new THREE.Mesh(new THREE.BoxGeometry(.06,.4,1.06),paint);pl.position.set(x,.99,0);pl.rotation.z=x>0?-.5:0;g.add(pl)});
 B2(g,0,.33,0,2.72,.1,1.2,trimM);                                                                                          /* กันชนล่าง */
 [[-.85,.6],[.85,.6],[-.85,-.6],[.85,-.6]].forEach(([x,z])=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.2,24).rotateX(Math.PI/2),tire);t.position.set(x,.29,z);t.castShadow=true;g.add(t);
  const r=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.21,16).rotateX(Math.PI/2),rim);r.position.set(x,.29,z);g.add(r);for(let i=0;i<5;i++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.04,.3,.215),rim);sp.position.set(x,.29,z);sp.rotation.z=i/5*Math.PI;g.add(sp)}});
 [-1,1].forEach(sz=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.06,.1),paint);m.position.set(.5,.86,sz*.62);g.add(m)});      /* กระจกข้าง */
 return g}
function B2(par,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o}
const cars=[[-14,-9.6,3.2,0xd33a3a],[12,-13.2,-2.5,0x2a6fdb]].map(([x,z,v,col])=>{const g=new THREE.Group(),body=carMesh(col),fx=v>0?1:-1;body.rotation.y=fx>0?0:Math.PI;g.add(body);
 [-.42,.42].forEach(dz=>{B2(g,fx*1.39,.58,dz,.04,.13,.26,new THREE.MeshBasicMaterial({color:0xfff6c8}));B2(g,-fx*1.42,.6,dz,.04,.11,.24,new THREE.MeshBasicMaterial({color:0xff2a2a}))});
 add(g,x,0,z);return{g,v}});
/* ---------- ตัวร้าน ---------- */
plane(0,.005,-.25,12,9.5,World.mats.shopFloor,0,-Math.PI/2);
plane(-6,1.9,-.25,9.5,3.8,World.mats.shopWall,Math.PI/2);plane(6,1.9,-.25,9.5,3.8,World.mats.shopWall,-Math.PI/2);
const red=mt(0xb3121f,{roughness:.6});
[[-5.75,.5],[-1.22,.24],[1.22,.24],[5.75,.5]].forEach(([x,w])=>box(x,1.4,-5,w,2.8,.24,red));box(0,3.3,-5,12,1,.24,red);
[-3.42,3.42].forEach(x=>{box(x,.25,-5,4.16,.5,.22,0x3a3d45);add(new THREE.Mesh(new THREE.PlaneGeometry(4.16,2.3),glass),x,1.65,-5);[-.7,.7].forEach(d=>box(x+d,1.65,-5,.05,2.3,.08,0x30333a))});
const doors=[-1,1].map(sg=>{const g=new THREE.Group();add(new THREE.Mesh(new THREE.PlaneGeometry(1.08,2.65),glass),0,1.36,0,g);[[0,.05,1.1,.1],[0,2.67,1.1,.08],[-.52,1.36,.06,2.65],[.52,1.36,.06,2.65],[-sg*.38,1.15,.05,.6]].forEach(([x,y,w,h])=>box(x,y,0,w,h,.07,0xd7dbe2,g));add(g,sg*.55,0,-4.88);return{g,sg}});
box(0,2.77,-4.9,2.5,.12,.2,0x30333a);
sign(0,3.32,-5.14,9.4,.86,Math.PI,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d61f2c');g.addColorStop(1,'#8e0e18');c.fillStyle=g;c.fillRect(0,0,w,h);
 const sh=c.createLinearGradient(0,0,w,0);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.45,'rgba(255,255,255,.12)');sh.addColorStop(.55,'rgba(255,255,255,0)');c.fillStyle=sh;c.fillRect(0,0,w,h);
 c.fillStyle='#ffe9a8';for(let x=14;x<w;x+=22){c.beginPath();c.arc(x,9,3.2,0,7);c.fill();c.beginPath();c.arc(x,h-9,3.2,0,7);c.fill()}
 const ix=w/2-250,iy=h/2-4;c.fillStyle='#fff';c.fillRect(ix-46,iy-34,92,60);c.fillStyle='#0f172a';c.fillRect(ix-38,iy-27,76,44);c.fillStyle='#22d3ee';c.fillRect(ix-30,iy-19,60,4);c.fillRect(ix-30,iy-9,40,4);c.fillStyle='#fff';c.fillRect(ix-8,iy+26,16,10);c.fillRect(ix-26,iy+36,52,5);
 c.textAlign='left';c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=10;c.shadowOffsetY=4;c.fillStyle='#fff';c.font=`900 96px ${World.FT}`;c.fillText('.COM',w/2-180,h/2-12);c.shadowColor='transparent';
 c.fillStyle='#22d3ee';c.beginPath();c.arc(w/2-168,h/2+26,9,0,7);c.fill();
 c.fillStyle='rgba(0,0,0,.28)';const tx='ประกอบคอมตามงบ · อัปเกรด · ซ่อม';c.font=`bold 34px ${World.FT}`;const tw=c.measureText(tx).width;c.beginPath();c.roundRect?c.roundRect(w/2+70,h/2-24,tw+40,50,25):c.rect(w/2+70,h/2-24,tw+40,50);c.fill();c.fillStyle='#ffe9a8';c.fillText(tx,w/2+90,h/2+2)},1760,160);
sign(0,3.2,-4.86,3.6,.5,0,plate('ยินดีต้อนรับ · WELCOME',62),1024,150);
{const aw=new THREE.Mesh(new THREE.BoxGeometry(12.2,.07,1.15),mt(0xffffff,{map:rep(tex(128,64,(c)=>{c.fillStyle='#d92b38';c.fillRect(0,0,64,64);c.fillStyle='#fff';c.fillRect(64,0,64,64)}),10,1)}));aw.rotation.x=-.28;add(aw,0,2.66,-5.62)}
sign(-3.4,2.08,-5.03,1.7,.55,Math.PI,(c,w,h)=>{c.fillStyle='#05070a';c.beginPath();c.roundRect?c.roundRect(4,4,w-8,h-8,30):c.rect(4,4,w-8,h-8);c.fill();c.strokeStyle='#ff3d71';c.lineWidth=6;c.shadowColor='#ff3d71';c.shadowBlur=18;c.stroke();c.shadowColor='#4ade80';c.shadowBlur=24;c.fillStyle='#b6ffcf';c.font=`bold 84px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('OPEN',w/2-60,h/2+4);c.shadowColor='#facc15';c.fillStyle='#fff3b0';c.font=`bold 56px ${World.FT}`;c.fillText('เปิด',w/2+150,h/2+6)},512,164);
/* ---------- ตัวตึกชั้นบน + หลังคา (แสดงตอนดูจากด้านนอก จะได้ไม่บังมุมมองในร้าน) ---------- */
const upper=new THREE.Group();scene.add(upper);
const winTex=tex(256,256,(c,w,h)=>{c.fillStyle='#e8e2d6';c.fillRect(0,0,w,h);c.fillStyle='#2b2f36';c.fillRect(20,20,216,216);
 const g=c.createLinearGradient(0,30,0,226);g.addColorStop(0,'#9fc3dc');g.addColorStop(1,'#4f6f8a');c.fillStyle=g;c.fillRect(30,30,196,196);
 c.fillStyle='#f5efe0';for(let i=0;i<9;i++)c.fillRect(30,34+i*12,196,7);c.fillStyle='#2b2f36';c.fillRect(124,30,8,196);c.fillRect(30,124,196,6);
 c.fillStyle='#c9c2b3';c.fillRect(12,226,232,16)});
const winMat=new THREE.MeshStandardMaterial({map:winTex,emissive:0xffd9a0,emissiveMap:winTex,emissiveIntensity:0,roughness:.5});
const cream=mt(0xf1ebe0,{roughness:.9}),trim=mt(0xb3121f,{roughness:.6}),dark=mt(0x2b2f36,{roughness:.7});
box(0,5.85,-5.02,12.3,4.1,.3,cream,upper);                                   /* ผนังหน้าชั้น 2-3 */
[4.0,7.75].forEach(y=>box(0,y,-5.2,12.5,.18,.3,trim,upper));                 /* คิ้วแบ่งชั้น */
[[-6.05,0],[6.05,0]].forEach(([x])=>box(x,3.9,-.25,.22,7.8,9.6,cream,upper)); /* ผนังข้าง */
box(0,3.9,4.55,12.3,7.8,.22,cream,upper);                                     /* ผนังหลัง */
box(0,7.86,-.25,12.3,.14,9.6,mt(0x9aa0a8),upper);                              /* หลังคา */
box(0,8.15,-5.1,12.5,.45,.25,cream,upper);box(0,8.15,4.55,12.5,.45,.22,cream,upper);[-6.15,6.15].forEach(x=>box(x,8.15,-.25,.22,.45,9.6,cream,upper)); /* ราวกันตก */
[[4.75,1],[6.75,0]].forEach(([y,floor])=>[-3.9,0,3.9].forEach((x,i)=>{
 const p=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.45),winMat);p.position.set(x,y+.05,-5.18);p.rotation.y=Math.PI;upper.add(p);
 box(x,y-.8,-5.3,2.4,.1,.3,dark,upper);                                       /* ขอบหน้าต่าง */
 if(floor&&i!=1){const ac=box(x+.75,y-.55,-5.38,.75,.48,.3,mt(0xdfe3e8,{roughness:.6}),upper);[-1,1].forEach(()=>{});const gr=new THREE.Mesh(new THREE.CircleGeometry(.17,16),mt(0x8a9098));gr.position.set(x+.75,y-.55,-5.54);gr.rotation.y=Math.PI;upper.add(gr)}}));
/* ป้ายตั้ง .COM ข้างตึก + โลโก้บนหลังคา */
{const vs=new THREE.Mesh(new THREE.PlaneGeometry(.9,3.2),new THREE.MeshBasicMaterial({map:tex(128,456,(c,w,h)=>{c.fillStyle='#b3121f';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#fff';c.textAlign='center';c.font=`bold 72px ${World.FT}`;['.','C','O','M'].forEach((ch,i)=>c.fillText(ch,w/2,90+i*104))})}));vs.position.set(-5.55,5.9,-5.42);vs.rotation.y=Math.PI;upper.add(vs);
 box(-5.55,5.9,-5.32,.95,3.25,.12,dark,upper)}
{const rs=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.1),new THREE.MeshBasicMaterial({map:tex(512,134,(c,w,h)=>{c.fillStyle='#14181f';c.fillRect(0,0,w,h);c.fillStyle='#4fd1c5';c.font=`bold 84px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('.COM',w/2,h/2+4);c.strokeStyle='#4fd1c5';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12)}),transparent:true}));rs.position.set(1.8,8.95,-5.2);rs.rotation.y=Math.PI;upper.add(rs);
 [-.3,3.9].forEach(x=>box(x,8.45,-5.15,.08,.7,.08,dark,upper))}
/* ถังน้ำและแอร์บนหลังคา */
{const tank=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.1,18),mt(0x3b82c4,{roughness:.5}));tank.position.set(-3.5,8.5,2.5);tank.castShadow=true;upper.add(tank);box(4,8.2,2,1.1,.6,.7,0xdfe3e8,upper)}
upper.visible=false;upper.traverse(o=>{if(o.isMesh)o.castShadow=false});
sign(3.4,2.05,-5.03,2.6,.6,Math.PI,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#0f3d1e');g.addColorStop(.5,'#111827');g.addColorStop(1,'#5b0f12');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#76b900';c.fillRect(0,0,10,h);c.fillStyle='#ed1c24';c.fillRect(w-10,0,10,h);c.textAlign='center';c.textBaseline='middle';c.font=`bold 64px ${World.FT}`;c.fillStyle='#a3e635';c.fillText('GeForce',w/2-140,62);c.fillStyle='#fff';c.fillText('·',w/2+4,62);c.fillStyle='#ff6b6b';c.fillText('Radeon',w/2+140,62);c.fillStyle='#facc15';c.font=`bold 38px ${World.FT}`;c.fillText('✦ จัดสเปคฟรี · ผ่อน 0% ✦',w/2,126)},700,164);
/* เคสโชว์ */
function showPC(x,y,z,ry,col){const g=new THREE.Group();box(0,.32,0,.3,.64,.6,0x15171d,g);/* realistic show PC: steel case on feet, interior visible through tempered glass (mobo, cooler, RAM, GPU, PSU shroud, cables) */
 const steel=new THREE.MeshStandardMaterial({color:0x1b1e26,roughness:.45,metalness:.6}),pcb=0x121a28,dk=0x0a0b0e,sil=new THREE.MeshStandardMaterial({color:0xb7bdc9,roughness:.3,metalness:.85}),gold=new THREE.MeshStandardMaterial({color:0xc9a24a,roughness:.3,metalness:.9});
 box(0,.32,0,.3,.64,.6,steel,g);[[-.11,-.24],[.11,-.24],[-.11,.24],[.11,.24]].forEach(([fx,fz])=>box(fx,-.012,fz,.05,.024,.05,0x0a0a0c,g,false));
 box(-.151,.32,0,.004,.6,.56,0x0c0d11,g,false);for(let i=0;i<9;i++)box(-.153,.06+i*.065,0,.003,.012,.5,0x2a2e38,g,false);   /* mesh front panel */
 box(0,.645,.12,.2,.006,.3,0x08090b,g,false);box(-.1,.64,-.27,.03,.012,.03,col,g,false);                              /* top vent + power button */
 box(.151,.32,0,.004,.56,.52,dk,g,false);                                                                              /* interior back plate */
 box(.155,.37,-.04,.006,.36,.32,pcb,g,false);                                                                          /* motherboard */
 box(.162,.46,-.12,.03,.1,.1,sil,g,false);box(.17,.46,-.12,.006,.075,.075,0x1a1d25,g,false);                          /* CPU cooler block */
 [0,1].forEach(i=>{const rm=new THREE.MeshBasicMaterial({color:col});box(.162,.5,-.22+i*.03,.012,.2,.018,0x15171d,g,false);box(.169,.5,-.22+i*.03,.003,.19,.008,rm,g,false);showRings.push({m:rm,o:x*.1+i*.3})});   /* RAM sticks, RGB light bar */
 box(.172,.2,.0,.05,.075,.38,0x20242d,g,false);box(.199,.2,.0,.004,.06,.36,0x0e1015,g,false);box(.17,.15,0,.02,.012,.3,gold,g,false);        /* GPU + backplate + gold pins */
 box(.16,.05,0,.05,.09,.5,0x07080a,g,false);box(.186,.05,0,.003,.015,.3,col,g,false);                                  /* PSU shroud with accent line */
 box(.176,.33,.2,.012,.3,.02,0x15151a,g,false);box(.176,.33,.23,.012,.26,.012,0x1e1e24,g,false);                       /* cable runs */
 const gl=box(.21,.32,0,.006,.58,.54,new THREE.MeshPhysicalMaterial({color:0xaac8e6,transparent:true,opacity:.14,roughness:.04,metalness:.1,clearcoat:1}),g,false);
 [.14,.42].forEach((h,i)=>{const m=new THREE.MeshBasicMaterial({color:col}),r=new THREE.Mesh(new THREE.TorusGeometry(.08,.012,6,24).rotateY(Math.PI/2),m);add(r,.19,h+.04,.12,g);showRings.push({m,o:x*.1+i*.2+z*.07});const hub=box(.188,h+.04,.12,.01,.05,.05,0x0b0c10,g,false)});pack(g);g.rotation.y=ry;add(g,x,y,z);return g}
/* draw-call saver: bake a model's opaque parts into one matte + one metal mesh (colour per vertex); animated (Basic) and glass (Physical) parts stay separate */
const PACK=[[.8,.05],[.38,.75]].map(([roughness,metalness])=>new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness}));
/* NPC joints: merge every plain-coloured piece into one vertex-coloured flat mesh (1-2 draw calls per joint instead of one per colour) */
const NPCVC=[0,1].map(d=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:.05,flatShading:true,side:d?THREE.DoubleSide:THREE.FrontSide}));
function packVC(j){NPCVC.forEach((mat,dbl)=>{const P=[],N=[],C=[];j.children.filter(o=>o.isMesh&&!o.children.length&&!o.userData.live&&!Array.isArray(o.material)&&!o.material.map&&!o.material.transparent&&(o.material.side===THREE.DoubleSide)==!!dbl).forEach(o=>{o.updateMatrix();const q=o.geometry.toNonIndexed().applyMatrix4(o.matrix),c=o.material.color,a=q.attributes.position.array,n=q.attributes.normal.array;for(let i=0;i<a.length;i+=3){C.push(c.r,c.g,c.b);P.push(a[i],a[i+1],a[i+2]);N.push(n[i],n[i+1],n[i+2])}q.dispose();j.remove(o);o.geometry.dispose()});
  if(!P.length)return;const geo=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([n,a])=>geo.setAttribute(n,new THREE.Float32BufferAttribute(a,3)));const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;j.add(m)})}
function pack(g){PACK.forEach((mat,metal)=>{const P=[],N=[],C=[];g.children.filter(o=>o.isMesh&&o.material.type=='MeshStandardMaterial'&&(o.material.metalness>.4)==!!metal).forEach(o=>{o.updateMatrix();const q=o.geometry.toNonIndexed().applyMatrix4(o.matrix),c=o.material.color,a=q.attributes.position.array;for(let i=0;i<a.length;i+=3){C.push(c.r,c.g,c.b);P.push(a[i],a[i+1],a[i+2]);N.push(q.attributes.normal.array[i],q.attributes.normal.array[i+1],q.attributes.normal.array[i+2])}g.remove(o);o.geometry.dispose()});
 if(!P.length)return;const geo=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([n,a])=>geo.setAttribute(n,new THREE.Float32BufferAttribute(a,3)));const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m)})}
function table(x,z,w,d){box(x,.72,z,w,.08,d,World.mats.counter);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(x+a*(w/2-.1),.34,z+b*(d/2-.1),.09,.68,.09,0x2d3038))}
table(-3.4,-4.2,2.6,.8);table(3.4,-4.2,2.6,.8);[-4.1,-2.7,2.7,4.1].forEach((x,i)=>showPC(x,.76,-4.2,-Math.PI/2,0x00e5ff));
table(-2.9,1.1,1.8,1);showPC(-3.35,.76,1.1,.7,0xff33aa);
/* animated cartoon dancer shown on the shop displays (drawn live on a canvas; original character, no video) */
const DANCE=(()=>{const cv=document.createElement('canvas');cv.width=320;cv.height=180;const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;let last=-1;
 const limb=(c,x,y,a1,l1,a2,l2,w,col)=>{const x1=x+Math.sin(a1)*l1,y1=y+Math.cos(a1)*l1,x2=x1+Math.sin(a2)*l2,y2=y1+Math.cos(a2)*l2;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineTo(x2,y2);c.stroke();return[x2,y2]};
 function dancer(c,cx,gy,s,T,ph,pal){const b=T*Math.PI*4+ph,hop=Math.abs(Math.sin(b))*10*s,sway=Math.sin(b*.5)*9*s,mv=Math.floor((T/4+ph)%3),x=cx+sway,hy=gy-hop;
  const hipY=hy-34*s,shY=hipY-30*s,hdY=shY-15*s;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(cx+sway*.5,gy+2,18*s*(1-hop/60),4*s,0,0,7);c.fill();
  const arm=(sg,up)=>{const a=up?Math.PI-.35*sg+Math.sin(b+sg)*.5:sg*(1.1+Math.sin(b+(sg>0?0:1.6))*.7);limb(c,x+sg*7*s,shY+3*s,a,14*s,a+sg*(up?.4:.5)*Math.sin(b*2),13*s,5*s,pal.skin)};
  [-1,1].forEach(sg=>{const k=Math.sin(b+(sg>0?0:Math.PI))*.4;limb(c,x+sg*5*s,hipY,sg*.18+k,16*s,sg*.1-k*.6,15*s,6*s,pal.pants)});
  c.fillStyle=pal.shoe;[-1,1].forEach(sg=>c.fillRect(x+sg*9*s-5*s,gy-hop-3*s,10*s,4*s));
  c.strokeStyle=pal.top;c.lineWidth=15*s;c.lineCap='round';c.beginPath();c.moveTo(x,hipY);c.lineTo(x+Math.sin(b)*3*s,shY);c.stroke();
  arm(-1,mv==1||mv==2&&Math.sin(b)>0);arm(1,mv==0||mv==2&&Math.sin(b)<0);
  const hx=x+Math.sin(b)*3*s;c.fillStyle=pal.skin;c.beginPath();c.arc(hx,hdY,11*s,0,7);c.fill();
  c.fillStyle=pal.hair;c.beginPath();c.arc(hx,hdY-2*s,12*s,Math.PI,0);c.fill();c.fillRect(hx-12*s,hdY-2*s,4*s,18*s);c.fillRect(hx+8*s,hdY-2*s,4*s,18*s);
  c.fillStyle='#222';c.beginPath();c.arc(hx-4*s,hdY+1*s,1.6*s,0,7);c.arc(hx+4*s,hdY+1*s,1.6*s,0,7);c.fill();
  c.strokeStyle='#c2416b';c.lineWidth=1.4*s;c.beginPath();c.arc(hx,hdY+4*s,3*s,.1,Math.PI-.1);c.stroke();
  c.fillStyle='rgba(255,110,130,.5)';[-1,1].forEach(sg=>{c.beginPath();c.arc(hx+sg*7*s,hdY+4*s,2.2*s,0,7);c.fill()})}
 function draw(T){if(T-last<.045)return;last=T;const c=cv.getContext('2d'),w=320,h=180,hue=(T*30)%360;
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,`hsl(${hue},70%,18%)`);g.addColorStop(1,`hsl(${hue+60},75%,30%)`);c.fillStyle=g;c.fillRect(0,0,w,h);
  [0,1,2].forEach(i=>{const a=Math.sin(T*1.7+i*2)*.5;c.fillStyle=`hsla(${hue+i*80},90%,70%,.16)`;c.beginPath();c.moveTo(60+i*100,0);c.lineTo(60+i*100-50+a*60,h);c.lineTo(60+i*100+50+a*60,h);c.fill()});
  c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,h-34,w,34);
  for(let i=0;i<14;i++){const bh=8+Math.abs(Math.sin(T*6+i))*18;c.fillStyle=`hsla(${hue+i*12},90%,65%,.8)`;c.fillRect(8+i*22,h-bh,14,bh)}
  dancer(c,70,h-40,.8,T,.3,{skin:'#f1c9a5',hair:'#2a1a14',top:'#ff7ab8',pants:'#3b4a8c',shoe:'#fff'});
  dancer(c,250,h-40,.8,T,.65,{skin:'#e0ac84',hair:'#6b3a1e',top:'#4fd1c5',pants:'#222',shoe:'#fff'});
  dancer(c,160,h-34,1.25,T,0,{skin:'#f1c9a5',hair:'#14100e',top:'#ffd166',pants:'#7a3fbf',shoe:'#fff'});
  c.fillStyle='#fff';c.font='bold 14px system-ui';c.textAlign='left';c.fillText('♪ DANCE PARTY',10,18);t.needsUpdate=true}
 return{t,draw}})();
const dscr=(x,y,z,w,h,ry)=>plane(x,y,z,w,h,new THREE.MeshBasicMaterial({map:DANCE.t,toneMapped:false}),ry);
const scr=(x,y,z,w,h,ry,a,b,label)=>sign(x,y,z,w,h,ry,(c,cw,ch)=>{const g=c.createLinearGradient(0,0,cw,ch);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,cw,ch);
 /* realistic display content: glow, benchmark HUD, product title, scanline/glare */
 const rg=c.createRadialGradient(cw*.7,ch*.35,5,cw*.7,ch*.35,cw*.6);rg.addColorStop(0,'rgba(255,255,255,.35)');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(0,0,cw,ch);
 c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.moveTo(0,ch);c.lineTo(0,ch*.72);for(let i=0;i<=12;i++)c.lineTo(i*cw/12,ch*(.62+.1*Math.sin(i*1.3)));c.lineTo(cw,ch);c.fill();
 c.fillStyle='#fff';c.textAlign='center';c.font=`bold 44px ${World.FT}`;c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;c.fillText(label,cw/2,ch/2+10);c.shadowBlur=0;
 c.textAlign='left';c.font='bold 13px system-ui';c.fillStyle='rgba(255,255,255,.9)';c.fillText('FPS 144',12,22);c.fillStyle='rgba(255,255,255,.55)';c.fillText('GPU 62°C  4K ULTRA',12,38);
 c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();for(let i=0;i<=20;i++){const y=ch-18-8*Math.sin(i*.9)-3*Math.sin(i*2.3);i?c.lineTo(cw-96+i*4,y):c.moveTo(cw-96,y)}c.stroke();
 c.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<ch;y+=3)c.fillRect(0,y,cw,1);
 const gl=c.createLinearGradient(0,0,cw,ch);gl.addColorStop(0,'rgba(255,255,255,.18)');gl.addColorStop(.35,'rgba(255,255,255,0)');c.fillStyle=gl;c.fillRect(0,0,cw,ch)},384,224);
box(-2.45,.81,.9,.4,.04,.25,0x222222);box(-2.45,.94,.88,.06,.22,.06,0x222222);box(-2.45,1.3,.9,.9,.56,.05,0x0c0d10);dscr(-2.45,1.3,.929,.84,.5,0);   /* neck stops below the panel (it poked through the screen) */
/* ชั้นวางสินค้าซ้าย */
/* ชั้นวางหน้าร้าน: ล่าง PSU · กลาง การ์ดจอ · บน CPU/แรม พร้อมป้ายหมวด */
[[0.55,4,'PSU',.4,.42,8],[1.35,0,'การ์ดจอ · GPU',.3,.44,9],[2.15,1,'CPU · RAM',.3,.32,10]].forEach(([y,pi,name,h,d,n],r)=>{box(-5.72,y,-1.4,.5,.06,4.6,0xd9dce2);const step=4.3/n;
 for(let i=0;i<n;i++){const k=r==2&&i>=n/2?2:pi;box(-5.72,y+.03+h/2,-3.45+step/2+i*step,.34,h,Math.min(d,step-.06),World.productMat(k))}
 plane(-5.455,y-.02,-1.4,1.8,.13,new THREE.MeshBasicMaterial({map:tex(256,20,(c,w,h2)=>{c.fillStyle='#1f2937';c.fillRect(0,0,w,h2);c.fillStyle='#fde047';c.font='bold 15px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,w/2,h2/2+1)})}),Math.PI/2)});
sign(-5.96,2.95,-1.4,3.4,.5,Math.PI/2,plate('อุปกรณ์ · COMPONENTS',66),1024,150);
/* ผนังจอขวา */
[-3.2,-1.4,.4].forEach((z,i)=>{box(5.95,1.85,z,.07,.96,1.6,0x0c0d10);dscr(5.9,1.85,z,1.5,.86,-Math.PI/2)});
table(5.35,-1.4,.9,4.4);[-2.9,-1.5,-.1].forEach(z=>showPC(5.35,.76,z,Math.PI,0x7cff6b));
sign(5.96,2.95,-1.4,3.4,.5,-Math.PI/2,text('#14181f','#fff','จอ · เครื่องโชว์',64),1024,150);
/* กระถางต้นไม้ */
[[-5.4,3.4],[5.4,2.6],[5.4,-4.3]].forEach(([x,z])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.28,.2,.45,14),mt(0xb5651d));p.castShadow=true;add(p,x,.23,z);for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),mt(0x2f8f45));l.castShadow=true;add(l,x+Math.cos(i*1.26)*.16,.62+(i%2)*.2,z+Math.sin(i*1.26)*.16)}});
/* เคาน์เตอร์ */
box(2.4,.5,1.75,3.2,1,.7,0x242936);box(2.4,1.04,1.75,3.4,.08,.86,World.mats.counter);box(2.4,.5,1.39,3,.08,.02,new THREE.MeshBasicMaterial({color:0x4fd1c5}),scene,false);
sign(2.4,.72,1.385,2.2,.32,Math.PI,plate('เคาน์เตอร์ · COUNTER',70),1024,150);
box(3.35,1.28,1.8,.62,.4,.06,0x111318);box(3.35,1.1,1.8,.1,.08,.1,0x111318);scr(3.35,1.28,1.76,.56,.34,Math.PI,'#0b486b','#3b8d99','POS');
box(1,1.16,1.75,.45,.16,.35,0x9aa0aa);

/* ---------- คน ---------- */
const pick=a=>a[(Math.random()*a.length)|0];
/* NPC roles (low-poly cast): weight, gender (null = either). Each sets outfit colours and extra pieces that figure() draws */
const ROLES=[['casual',3,null],['stuM',2,false],['stuF',2,true],['teacher',1.2,null],['office',1.5,null],['vendor',1,null],['doctor',1,null],['police',.8,null],['elder',1.5,null],['kid',1,null],['worker',.8,false],['chef',.6,null],['athlete',.8,null],['gang',.8,null],['witch',.25,true],['mystery',.25,null],['soldier',.6,null],['business',1,null],['merchant',.8,null],['villager',1,null],['elf',.35,null],['angel',.3,null],['demon',.3,null],['anime',1.2,null],['maid',.5,true],['princess',.3,true],['pet',.6,null]];
function role(k){const opts=ROLES.filter(r=>r[2]==null||r[2]==k.female);let t=Math.random()*opts.reduce((a,r)=>a+r[1],0),R=opts[0];for(const r of opts)if((t-=r[1])<=0){R=r;break}
 k.role=R[0];const set=o=>Object.assign(k,o);
 switch(k.role){
 case 'stuM':set({shirt:0xf4f4f2,pants:0x1f2433,style:6,tie:0x23314f,acc:pick([.3,.6,.6]),acc2:pick([.8,.3]),bag:0x1f2937,shoe:0x111111});break;
 case 'stuF':set({shirt:0xf6f6f4,pants:0x1e2a4a,style:6,skirt:true,bow:0xf07aa0,acc:.6,acc2:pick([.8,.3]),bag:0x3b2a2a,shoe:0x111111,hs:pick([3,3,2,4])});break;
 case 'teacher':set({shirt:pick([0xd8c7a3,0xeae6dc,0x9fb6cf]),pants:pick([0x5b4a36,0x2c3340]),style:6,acc:pick([.3,.3,.6]),acc2:.3,tie:k.female?0:0x2b2b2b,skirt:k.female&&Math.random()<.6});break;
 case 'office':set({shirt:0xf2f2f2,pants:0x1c1f26,style:6,tie:pick([0x1e3a8a,0x7f1d1d,0x111827]),coat:0x1f2430,acc:pick([.3,.6,.6]),acc2:.3,shoe:0x111111});break;
 case 'vendor':set({shirt:pick([0xf4efe6,0xc7a17a,0x7aa0c7]),style:6,apron:pick([0x5a3a22,0x6b7a3a,0x7a2e2e]),hat:pick(['bandana','cap']),hatC:pick([0xd9c7a6,0x3b6b3a,0x8a2b2b]),acc:.6,acc2:.3});break;
 case 'doctor':set({shirt:pick([0x7fb3c9,0x9ec5d6,0xf2f2f2]),pants:pick([0x6f9bb0,0x2c3e50]),style:6,coat:0xf8f8f8,acc:pick([.3,.6]),acc2:.3,hat:Math.random()<.3?'nurse':null});break;
 case 'police':set({shirt:0x1d2433,pants:0x161b26,style:6,long:true,hat:'police',hatC:0x151a24,acc:.6,acc2:.3,shoe:0x111111});break;
 case 'elder':set({hair:pick([0xcfcfcf,0xb8b8b8,0xe6e6e6]),shirt:pick([0xd9ceb8,0xe8e2d4]),style:6,coat:pick([0x7a5232,0x6b6253,0x8a6a4a]),pants:pick([0x5b4636,0x4a4a4a]),acc:pick([.3,.6]),acc2:.3,cane:Math.random()<.6,stache:!k.female,hs:k.female?4:0,h:.88+Math.random()*.06});break;
 case 'kid':set({h:.7+Math.random()*.06,hat:Math.random()<.5?'kid':null,hatC:0xf5c518,acc:.6,acc2:.8,bag:pick([0xe11d48,0x2563eb,0xf59e0b]),style:pick([0,1]),skirt:k.female&&Math.random()<.5});break;
 case 'worker':set({shirt:pick([0x3b82f6,0xf97316]),pants:0x274b7a,style:6,apron:0x2b4a7a,hat:'hard',hatC:0xf5c518,acc:.6,acc2:.3});break;
 case 'chef':set({shirt:0xf8f8f8,pants:0x222222,style:6,long:true,apron:0xf0f0f0,hat:'chef',acc:.6,acc2:.3});break;
 case 'athlete':set({shirt:pick([0x111827,0xdc2626,0x2563eb,0xf5f5f5]),style:5,num:String(pick([7,10,23,29,8])),pants:0x111111,acc:.6,acc2:.3});break;
 case 'gang':set({shirt:pick([0x3b3b3b,0x7f1d1d,0x1e3a8a,0x4b5563]),style:3,pants:0x1f2a44,acc:pick([.1,.6,.6]),acc2:pick([.8,.3])});break;
 case 'witch':set({shirt:0x2a1f3d,style:6,long:true,coat:0x2a1f3d,hat:'witch',hatC:0x3a2a5a,hair:pick([0xe8e8f0,0x6b4fb3,0x14100e]),hs:3,acc:.6,acc2:.3});break;
 case 'soldier':set({shirt:0x5b6b3a,camo:1,pants:0x4a5530,style:6,long:true,hat:'helmet',hatC:0x4d5a32,shades:Math.random()<.5,acc:.6,acc2:.8,bag:0x3f4a2a,shoe:0x2b2b2b});break;
 case 'business':set({shirt:0xf4f4f4,style:6,coat:pick([0x111318,0x2b2f3a,0x3a2f2a]),pants:0x15171c,tie:pick([0x111111,0x7f1d1d,0x1e3a8a]),shades:Math.random()<.4,acc:.6,acc2:.3,shoe:0x111111});break;
 case 'merchant':set({shirt:pick([0xeae2d0,0xb9c8d8]),style:6,apron:pick([0x3a3a3a,0x5a4030]),hat:'flat',hatC:pick([0x3b5b3a,0x6b5a40,0x3a3a44]),acc:.6,acc2:.3});break;
 case 'villager':set({style:pick([2,6,4]),hat:Math.random()<.6?'straw':null,hatC:0xd9b36a,pants:pick([0x5b4636,0x3b4a5a]),acc:.6,acc2:.3});break;
 case 'elf':set({ears:'elf',hair:pick([0xf3e3a0,0xe8e8ee,0xc8d6c0,0xf0d080]),shirt:pick([0xe8f0e0,0x3b6b4a,0xf4f4f8]),style:6,long:true,pants:pick([0x5b6b4a,0xf0f0f0]),skirt:k.female,acc:.6,acc2:.3,hs:k.female?3:0});break;
 case 'angel':set({halo:1,wings:0xffffff,shirt:0xfafafa,pants:0xf2f2f2,style:6,skirt:k.female,hair:pick([0xf3e3a0,0xffffff,0xf0c96a]),shoe:0xf5f5f5,acc:.6,acc2:.3});break;
 case 'demon':set({horns:1,wings:0x2a1a2e,shirt:0x1a1a22,coat:0x3a1020,pants:0x111116,style:6,hair:pick([0x14100e,0x7a1020,0x3a2050]),acc:.6,acc2:.3,shoe:0x111111});break;
 case 'anime':set({hair:pick([0xff8fc0,0x6fb6ff,0xb38bff,0xf3e3a0,0x7fe0c8,0xffffff]),shirt:0xf6f6f4,style:6,bow:pick([0xf07aa0,0x3b82f6,0x111827]),skirt:k.female,pants:pick([0x1e2a4a,0x3a2a5a,0x7a2e4a]),tails:k.female&&Math.random()<.6,acc:.6,acc2:.3,shoe:0x111111,hs:k.female?pick([3,2]):0});break;
 case 'maid':set({shirt:0x1a1a22,style:6,skirt:true,pants:0x1a1a22,apron:0xffffff,band:1,bow:0xffffff,acc:.6,acc2:.3,shoe:0x111111,hs:pick([3,2])});break;
 case 'princess':set({shirt:pick([0xf9a8d4,0xc4b5fd,0xfde68a]),style:6,skirt:true,pants:pick([0xf472b6,0xa78bfa,0xfbbf24]),crown:1,hair:pick([0xf3e3a0,0xff9fc6,0xd9b36a]),acc:.6,acc2:.3,shoe:0xffffff,hs:3,tails:Math.random()<.4});break;
 case 'pet':{const fur=pick([0xf2a65a,0x8a8a8a,0xf4f4f4,0x6b4423,0x222222]);set({animal:pick(['cat','dog','bear']),fur,hair:fur,shirt:fur,style:3,pants:pick([0x1f2a44,0x3b3b3b]),acc:.6,acc2:.3})}break;
 case 'mystery':set({shirt:0x1b1f2e,style:3,long:true,coat:0x1b1f2e,hat:'hood',hatC:0x1b1f2e,pants:0x14161f,acc:.6,acc2:.3});break}
 return k}const randomLook=female=>role({female:female===undefined?Math.random()<.5:!!female,skin:pick([0xf1c9a5,0xe0ac84,0xc68e63,0xf5d6ba,0x9c6b45]),shirt:pick([0x2a6fdb,0xd33a3a,0x27ae60,0xf2a900,0x8e44ad,0xeeeeee,0x16a085,0xff7aa8,0x34495e,0x0ea5e9,0xf97316]),pants:pick([0x1f2a44,0x3b3b3b,0x5b4636,0x2c3e50,0x274b7a]),hair:pick([0x14100e,0x2b1b12,0x4a2f1d,0x111111,0x6b4423,0x8a5a2b]),h:.92+Math.random()*.14,
 style:(Math.random()*5)|0,print:(Math.random()*4)|0,shoe:pick([0xffffff,0x111111,0xe11d48,0x2563eb,0xf59e0b]),acc:Math.random(),acc2:Math.random(),bag:pick([0x334155,0x7c2d12,0x166534,0x1e3a8a])});
/* ---- ลายผ้า / หน้า วาดด้วย canvas (ไม่ต้องโหลดรูป) ---- */
const css=c=>'#'+(c>>>0).toString(16).padStart(6,'0'),shade=(c,f)=>{const r=c>>16&255,g=c>>8&255,b=c&255,m=v=>Math.max(0,Math.min(255,Math.round(f>0?v+(255-v)*f:v*(1+f))));return css(m(r)<<16|m(g)<<8|m(b))};
const ctex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;if(rep){t.wrapS=THREE.RepeatWrapping;t.offset.x=.5}return t};
const noise=(x,w,h,a,n=900)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${Math.random()*a})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}};
function shirtTex(k){return ctex(256,128,(x,w,h)=>{const b=k.shirt;x.fillStyle=css(b);x.fillRect(0,0,w,h);
  if(k.camo)for(let i=0;i<46;i++){x.fillStyle=pick(['#3d4a26','#6b7a45','#2b2b1e','#8a8a5a']);x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,8+Math.random()*16,5+Math.random()*9,Math.random()*3,0,7);x.fill()}
 if(k.style==1){x.fillStyle=shade(b,-.35);for(let y=6;y<h;y+=18)x.fillRect(0,y,w,7)}                      /* ลายทาง */
 else if(k.style==2){x.globalAlpha=.35;x.fillStyle=shade(b,-.5);for(let i=0;i<w;i+=32)x.fillRect(i,0,10,h);for(let j=0;j<h;j+=32)x.fillRect(0,j,w,10);x.globalAlpha=.25;x.fillStyle='#fff';for(let i=14;i<w;i+=32)x.fillRect(i,0,2,h);x.globalAlpha=1} /* ลายสก็อต */
 else if(k.style==3){x.fillStyle=shade(b,-.18);x.fillRect(w/2-46,74,92,40);x.strokeStyle=shade(b,-.4);x.lineWidth=3;x.strokeRect(w/2-46,74,92,40);x.strokeStyle='#eee';x.lineWidth=3;[-12,12].forEach(d=>{x.beginPath();x.moveTo(w/2+d,4);x.lineTo(w/2+d*1.2,40);x.stroke()})} /* ฮู้ด */
 else if(k.style==4){x.fillStyle=shade(b,.25);x.beginPath();x.moveTo(w/2-30,0);x.lineTo(w/2,26);x.lineTo(w/2+30,0);x.fill();x.fillStyle='#fff';[34,50].forEach(y=>{x.beginPath();x.arc(w/2,y,3,0,7);x.fill()})} /* โปโล */
 if(k.style==0||k.style==1){const cx=w/2,cy=58;x.save();                                                  /* ลายสกรีนหน้าอก */
  if(k.print==0){x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,22,0,7);x.fill();x.fillStyle=css(b);x.font='bold 20px Kanit,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('PC',cx,cy+1)}
  else if(k.print==1){x.fillStyle='#ffd319';x.beginPath();x.moveTo(cx+4,cy-26);x.lineTo(cx-12,cy+4);x.lineTo(cx,cy+4);x.lineTo(cx-6,cy+26);x.lineTo(cx+14,cy-6);x.lineTo(cx+2,cy-6);x.closePath();x.fill()}
  else if(k.print==2){x.fillStyle='#fff';x.font='bold 22px Kanit,sans-serif';x.textAlign='center';x.fillText('GG',cx,cy+8);x.fillRect(cx-24,cy+14,48,3)}
  else{const g=x.createLinearGradient(cx-26,0,cx+26,0);['#f43f5e','#f59e0b','#22c55e','#3b82f6','#a855f7'].forEach((c,i)=>g.addColorStop(i/4,c));x.fillStyle=g;x.fillRect(cx-26,cy-14,52,28)}
  x.restore()}
 if(k.num){x.fillStyle=k.shirt==0xf5f5f5?'#1f2937':'#fff';x.font='bold 46px Kanit,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(k.num,w/2,64)}
 x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=4;x.beginPath();x.moveTo(0,h-3);x.lineTo(w,h-3);x.stroke();                /* ชายเสื้อ */
 noise(x,w,h,.06)},1)}
function pantsTex(k){return ctex(64,128,(x,w,h)=>{x.fillStyle=css(k.pants);x.fillRect(0,0,w,h);noise(x,w,h,.12,700);
 x.strokeStyle='rgba(255,255,255,.12)';for(let y=0;y<h;y+=3){x.beginPath();x.moveTo(0,y);x.lineTo(w,y+6);x.stroke()}
 x.strokeStyle=k.pants==0x274b7a||k.pants==0x1f2a44?'rgba(240,180,90,.55)':'rgba(0,0,0,.3)';x.setLineDash([4,3]);x.lineWidth=2;x.beginPath();x.moveTo(w*.25,0);x.lineTo(w*.25,h);x.stroke()},1)}
function hairTex(k){return ctex(128,64,(x,w,h)=>{x.fillStyle=css(k.hair);x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.strokeStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${.03+Math.random()*.06})`;const a=Math.random()*w;x.beginPath();x.moveTo(a,0);x.quadraticCurveTo(a+4,h/2,a-2,h);x.stroke()}})}
function faceTex(k,closed){return ctex(512,256,(x)=>{x.scale(2,2);const w=256,h=128;x.fillStyle=css(k.skin);x.fillRect(0,0,w,h);
 const g=x.createRadialGradient(64,70,4,64,70,70);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(0,0,0,.08)');x.fillStyle=g;x.fillRect(0,0,w,h);
 const cx=64,ey=60;x.fillStyle='rgba(255,110,120,.4)';[-21,21].forEach(d=>{x.beginPath();x.ellipse(cx+d,ey+16,7.5,4.2,0,0,7);x.fill()});
 const iris=k.iris||(k.iris=pick(['#2f7fd1','#3b9b6a','#8a5a2b','#6b4fb3','#b0562f','#3a2418']));
 x.strokeStyle=shade(k.hair,-.2);x.lineWidth=2.2;x.lineCap='round';[-1,1].forEach(sg=>{x.beginPath();x.moveTo(cx+sg*6,ey-12);x.quadraticCurveTo(cx+sg*13,ey-15.5,cx+sg*20,ey-11.5);x.stroke()});
 [-1,1].forEach(sg=>{const ex=cx+sg*13;
  if(!closed){x.save();x.beginPath();x.ellipse(ex,ey+1,6.6,8.2,0,0,7);x.fillStyle='#fff';x.fill();x.clip();
   const ig=x.createLinearGradient(0,ey-7,0,ey+9);ig.addColorStop(0,'#160e12');ig.addColorStop(.45,iris);ig.addColorStop(1,'#eaf6ff');x.fillStyle=ig;x.beginPath();x.ellipse(ex,ey+1.8,5.4,7,0,0,7);x.fill();
   x.fillStyle='#120b08';x.beginPath();x.ellipse(ex,ey+1.6,2.4,3.4,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+2.2,ey-2.2,2.2,0,7);x.fill();x.beginPath();x.arc(ex-2,ey+4.6,1.1,0,7);x.fill();x.restore()}
  /* upper lash line (also the closed-eye curve when blinking) */
  x.strokeStyle='#241611';x.lineWidth=k.female?2.8:2.2;x.beginPath();x.moveTo(ex-7,ey+(closed?1:-3));x.quadraticCurveTo(ex,ey+(closed?4:-10),ex+7,ey+(closed?1:-3));x.stroke();
  if(k.female){x.lineWidth=1.6;x.beginPath();x.moveTo(ex+sg*6.4,ey+(closed?1.5:-3.6));x.lineTo(ex+sg*9.6,ey+(closed?0:-6));x.stroke()}});
 x.strokeStyle=shade(k.skin,-.28);x.lineWidth=1.3;x.beginPath();x.moveTo(cx-1,ey+12);x.lineTo(cx+1.2,ey+12.6);x.stroke();
 x.strokeStyle=k.female?'#c2416b':'#8a3b3b';x.lineWidth=2;x.fillStyle='#fff';x.beginPath();x.moveTo(cx-5.5,ey+17.5);x.quadraticCurveTo(cx,ey+19,cx+5.5,ey+17.5);x.quadraticCurveTo(cx,ey+24.5,cx-5.5,ey+17.5);x.fill();x.stroke()})}
function figure(k){k=Object.assign({style:0,print:0,shoe:0xffffff,acc:1,acc2:1,bag:0x334155},k);
 {let hm=null;try{hm=!k.noModel&&typeof Hum!='undefined'&&Hum.make(k)}catch(e){console.warn('human make',e)}if(hm)return hm}
 if(k.hs==null)k.hs=k.female?pick([2,3,4,0]):pick([0,1,5,0,1]);if(k.skirt==null)k.skirt=k.female&&Math.random()<.4;
 const g=new THREE.Group(),skin=mt(k.skin,{roughness:.58}),shirtC=mt(k.shirt,{roughness:.85}),shirt=new THREE.MeshStandardMaterial({map:shirtTex(k),roughness:.85}),pants=new THREE.MeshStandardMaterial({map:pantsTex(k),roughness:.9}),
  hair=new THREE.MeshStandardMaterial({map:hairTex(k),roughness:.8,metalness:.05}),dark=mt(0x1a1a1a),shoe=mt(k.shoe,{roughness:.55}),sole=mt(0xf4f4f4,{roughness:.7}),lip=mt(shadeHex(k.skin,-.12),{roughness:.6});
 const mesh=(geo,m,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;return add(o,x,y,z,par)};
 const ball=(r,m,x,y,z,par,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,10,7),m,x,y,z,par);o.scale.set(sx,sy,sz);return o};
 /* แคปซูล: ทรงกระบอกหัวท้ายมน (r128 ยังไม่มี CapsuleGeometry) */
 const caps=(r1,r2,len,m,x,y,z,par)=>{const c=mesh(new THREE.CylinderGeometry(r1,r2,len,8,1,true),m,x,y,z,par);ball(r1,m,x,y+len/2,z,par);ball(r2,m,x,y-len/2,z,par);return c};
 const pivot=(x,y,par=g,z=0)=>{const p=new THREE.Group();add(p,x,y,z,par);return p};
 const longSleeve=k.style==2||k.style==3||k.long||!!k.coat;if(k.hat&&k.hs==1)k.hs=0;
 /* ---- ขา (มีเข่างอได้) ---- */
 const hips=pivot(0,.86),knees=[];
 const legs=[-.105,.105].map(x=>{const p=pivot(x,0,hips);const legM=k.skirt?skin:pants;
  caps(.088,.074,.34,legM,0,-.2,0,p);const kn=pivot(0,-.41,p);knees.push(kn);ball(.075,legM,0,0,0,kn);caps(.072,.058,.3,legM,0,-.19,0,kn);
  if(k.skirt){ball(.06,mt(0xf5f5f5),0,-.33,0,kn,1,.5,1)}
  const ft=pivot(0,-.4,kn);ball(.075,shoe,0,-.005,.045,ft,1,.68,1.75);const so=mesh(new THREE.CylinderGeometry(.078,.08,.03,8),sole,0,-.045,.045,ft);so.scale.z=1.75;
  if(k.shoe!=0x111111){const lc=mesh(new THREE.BoxGeometry(.05,.012,.06),mt(0xffffff),0,.03,.075,ft);lc.rotation.x=-.4}return p});
 /* ---- ลำตัว: โปรไฟล์ lathe (เอว-อก-ไหล่) ---- */
 const body=pivot(0,.86);
 const prof=[[.155,-.02],[.17,.06],[.16,.18],[.175,.3],[.205,.44],[.215,.52],[.19,.6],[.1,.66],[.05,.68]].map(([r,y])=>new THREE.Vector2(r,y));
 const tg=new THREE.LatheGeometry(prof,8);const torso=mesh(tg,shirt,0,0,0,body);torso.scale.z=.7;torso.rotation.y=0;
 mesh(new THREE.CylinderGeometry(.162,.158,.05,8),mt(shadeHex(k.pants,-.35)),0,.0,0,hips).scale.z=.72; /* เข็มขัด */
 const pelvis=ball(.165,k.skirt?mt(k.pants,{roughness:.9}):pants,0,-.04,0,hips,1,.62,.72);
 if(k.skirt){const sk=mesh(new THREE.CylinderGeometry(.165,.25,.32,8,1,true),mt(k.pants,{roughness:.9,side:THREE.DoubleSide}),0,-.17,0,hips);sk.scale.z=.8}
 if(k.style==3){const hood=mesh(new THREE.TorusGeometry(.12,.055,10,20,Math.PI*1.3),shirtC,0,.63,-.06,body);hood.rotation.set(Math.PI/2+.5,0,Math.PI*-.15);
  [-.04,.04].forEach(x=>mesh(new THREE.CylinderGeometry(.006,.006,.16,6),mt(0xeeeeee),x,.5,.15,body))}
 if(k.style<3){const nk=mesh(new THREE.TorusGeometry(.066,.014,8,20),mt(shadeHex(k.shirt,-.22)),0,.668,0,body);nk.rotation.x=Math.PI/2}
 if(k.style==4){const col=mesh(new THREE.TorusGeometry(.085,.022,8,20),shirtC,0,.645,0,body);col.rotation.x=Math.PI/2}
 if(k.coat){const c=mesh(new THREE.CylinderGeometry(.205,.27,.95,8,1,true,.5,Math.PI*2-1),mt(k.coat,{roughness:.85,side:THREE.DoubleSide}),0,.17,0,body);c.scale.z=.78}   /* open-front coat / cardigan / robe */
 if(k.tie)mesh(new THREE.BoxGeometry(.045,.28,.012),mt(k.tie),0,.43,.145,body);
 if(k.bow)[-1,1].forEach(sg=>{const b=mesh(new THREE.ConeGeometry(.04,.07,4),mt(k.bow),sg*.035,.6,.13,body);b.rotation.z=sg*Math.PI/2});
 if(k.apron)mesh(new THREE.BoxGeometry(.28,.62,.015),mt(k.apron,{roughness:.9}),0,.14,.148,body);
 /* ---- แขน (ไหล่ ศอก มือ นิ้วโป้ง) ---- */
 const sleeve=k.coat?mt(k.coat,{roughness:.85}):shirtC;const arms=[-.235,.235].map(x=>{const p=pivot(x,.56,body);ball(.074,sleeve,0,0,0,p);
  if(longSleeve)caps(.07,.06,.24,sleeve,0,-.15,0,p);else{caps(.075,.07,.1,sleeve,0,-.06,0,p);caps(.056,.05,.18,skin,0,-.19,0,p)}
  const fo=pivot(0,-.3,p);ball(.052,longSleeve?sleeve:skin,0,0,0,fo);caps(.05,.042,.22,longSleeve?sleeve:skin,0,-.13,0,fo);
  if(longSleeve)mesh(new THREE.CylinderGeometry(.047,.047,.035,14),mt(shadeHex(k.shirt,-.2)),0,-.255,0,fo);
  const hand=ball(.05,skin,0,-.3,.005,fo,.85,1.15,.6);ball(.022,skin,x>0?-.035:.035,-.29,.03,fo,1,1.4,1);
  p.rotation.z=x>0?.09:-.09;p.userData.fore=fo;return p});
 /* ---- คอ + หัว ---- */
 caps(.055,.06,.06,skin,0,.69,0,body);const head=new THREE.Group();add(head,0,.9,0,body);
 const open=faceTex(k,false),closed=faceTex(k,true),fm=new THREE.MeshStandardMaterial({map:open,roughness:.6});
 const hb=mesh(new THREE.SphereGeometry(.19,20,14),fm,0,0,0,head);hb.scale.set(.96,1.06,1);
 ball(.11,skin,0,-.1,.035,head,1.05,.75,1);                           /* คาง/แก้ม */
 ball(.011,skin,0,-.028,.183,head,1,1.1,1);                          /* จมูก */
 [-.185,.185].forEach(x=>ball(.04,skin,x,-.01,0,head,.45,1,.75));      /* หู */
 /* ---- ทรงผม ---- */
 const capH=mesh(new THREE.SphereGeometry(.2,12,6,0,Math.PI*2,0,Math.PI*.5),hair,0,.02,-.01,head);capH.rotation.x=-.28;capH.scale.set(1,k.hs==5?.9:1.05,1.04);
 mesh(new THREE.SphereGeometry(.196,12,7,Math.PI*.97,Math.PI*1.06,0,Math.PI*.7),hair,0,.012,-.008,head);   /* back of the head down to the nape */
 if(k.hs==0){const fr=ball(.12,hair,.03,.12,.075,head,1.3,.5,.72);fr.rotation.z=-.3}                                  /* สั้นปัดข้าง */
 else if(k.hs==1){for(let i=0;i<8;i++){const a=i/8*Math.PI*2,sp=mesh(new THREE.ConeGeometry(.055,.13,8),hair,Math.cos(a)*.11,.16,Math.sin(a)*.1-.02,head);sp.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6)}
  const fr=ball(.1,hair,0,.12,.085,head,1.5,.45,.7)}                                                                  /* ตั้งชี้ */
 else if(k.hs==2){ball(.2,hair,0,-.02,-.085,head,1.08,1,.9);[-1,1].forEach(sg=>ball(.09,hair,sg*.15,-.08,.04,head,.6,1.3,.9))} /* บ๊อบ */
 else if(k.hs==3){ball(.19,hair,0,-.12,-.08,head,1.1,1.6,.7);if(k.acc2<.5){const pony=ball(.07,hair,0,-.06,-.24,head,1,2,1);pony.rotation.x=.5}} /* ยาว */
 else if(k.hs==4){ball(.085,hair,0,.17,-.12,head)}                          /* มวย */
 const lock=(a,y,r,len,wd,sweep)=>{const c=mesh(new THREE.ConeGeometry(wd,len,4),hair,Math.sin(a)*r,y,Math.cos(a)*r,head);c.rotation.order='YXZ';c.rotation.set(Math.PI-.36,a,sweep);c.scale.z=.42};
 if(k.hs!=1&&k.hs!=5&&k.acc>=.22&&(!k.hat||/bandana|chef|nurse|straw/.test(k.hat))){   /* a cap covers the fringe */const side=k.acc2<.5?1:-1;[-.78,-.47,-.16,.15,.46,.77].forEach((a,i)=>lock(a,.108,.177,Math.abs(a)>.6?.13:.09+(i%2)*.022,.05,side*(.34-Math.abs(a)*.12)))}
 [-1,1].forEach(sg=>k.female?lock(sg*1.08,.022,.182,.18,.048,sg*.06):lock(sg*1.2,.055,.19,.09,.03,0));
 if(k.stache)ball(.036,hair,0,-.062,.178,head,1.7,.5,.6);
 if(k.cane)mesh(new THREE.CylinderGeometry(.015,.015,.8,5),mt(0x5a3a22),0,-.62,.03,arms[1].userData.fore);
 if(k.hat){const hc=mt(k.hatC||0xf8f8f8,{roughness:.8}),dome=(r,y,f=.5)=>mesh(new THREE.SphereGeometry(r,10,5,0,Math.PI*2,0,Math.PI*f),hc,0,y,0,head),disc=(r,y,z=0)=>mesh(new THREE.CylinderGeometry(r,r,.016,10),hc,0,y,z,head);
  if(k.hat=='police'){mesh(new THREE.CylinderGeometry(.2,.19,.1,10),hc,0,.16,0,head);disc(.235,.22,.01);const b=disc(.14,.1,.15);b.scale.z=.7;b.rotation.x=.18;mesh(new THREE.BoxGeometry(.05,.05,.01),mt(0xd4af37,{metalness:.7,roughness:.3}),0,.17,.2,head)}
  else if(k.hat=='hard'){dome(.222,.03).scale.y=.9;disc(.26,.04,.03)}
  else if(k.hat=='chef'){mesh(new THREE.CylinderGeometry(.17,.19,.28,10),hc,0,.28,0,head);ball(.2,hc,0,.44,0,head,1,.55,1)}
  else if(k.hat=='witch'){disc(.36,.12);const c=mesh(new THREE.ConeGeometry(.2,.5,10),hc,0,.38,-.02,head);c.rotation.x=-.18}
  else if(k.hat=='kid'){dome(.215,.03);disc(.28,.06)}
  else if(k.hat=='bandana'){dome(.212,.04,.42);mesh(new THREE.ConeGeometry(.05,.12,4),hc,0,-.02,-.2,head).rotation.x=-2.2}
  else if(k.hat=='cap'){dome(.212,.03,.42);const b=disc(.15,.06,.17);b.scale.z=.85;b.rotation.x=.14}
  else if(k.hat=='nurse'){mesh(new THREE.BoxGeometry(.18,.06,.1),hc,0,.2,.06,head)}
  else if(k.hat=='helmet'){dome(.235,.05,.5);disc(.25,.05);mesh(new THREE.BoxGeometry(.22,.045,.05),mt(0x1a1a1a),0,.16,.18,head)}
  else if(k.hat=='straw'){disc(.34,.1);dome(.19,.08,.5)}
  else if(k.hat=='flat'){dome(.212,.04,.4);const b=disc(.14,.07,.16);b.scale.z=.8;b.rotation.x=.25}
  else if(k.hat=='hood'){mesh(new THREE.SphereGeometry(.24,10,7,Math.PI/2+.75,Math.PI*2-1.5,0,Math.PI*.78),mt(k.hatC,{roughness:.9,side:THREE.DoubleSide}),0,.01,-.01,head);[-1,1].forEach(sg=>{const e=mesh(new THREE.ConeGeometry(.06,.12,4),hc,sg*.13,.22,-.02,head);e.rotation.z=-sg*.35})}}
 if(k.shades){const sm=mt(0x0b0b0b,{roughness:.2});[-1,1].forEach(sg=>mesh(new THREE.BoxGeometry(.085,.05,.02),sm,sg*.063,.012,.19,head));mesh(new THREE.BoxGeometry(.05,.012,.015),sm,0,.025,.195,head)}
 if(k.ears=='elf')[-1,1].forEach(sg=>{const e=mesh(new THREE.ConeGeometry(.035,.15,4),skin,sg*.205,.035,-.01,head);e.rotation.z=-sg*1.15});
 if(k.horns)[-1,1].forEach(sg=>{const h=mesh(new THREE.ConeGeometry(.035,.14,5),mt(0x2a2030),sg*.1,.21,.03,head);h.rotation.z=-sg*.45});
 if(k.halo){const h=mesh(new THREE.TorusGeometry(.13,.015,5,14),mt(0xffd84a),0,.27,-.02,head);h.rotation.x=Math.PI/2}
 if(k.crown){const gd=mt(0xf2c230,{roughness:.4});mesh(new THREE.CylinderGeometry(.1,.1,.05,8,1,true),gd,0,.21,0,head);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;mesh(new THREE.ConeGeometry(.024,.06,4),gd,Math.sin(a)*.1,.26,Math.cos(a)*.1,head)}}
 if(k.band){const b=mesh(new THREE.BoxGeometry(.3,.035,.05),mt(0xffffff),0,.165,.07,head);b.rotation.x=-.45}
 if(k.tails)[-1,1].forEach(sg=>{const tl=ball(.075,hair,sg*.21,-.08,-.06,head,1,2.8,1);tl.rotation.z=sg*.18});
 if(k.animal){const fm2=mt(k.fur);if(k.animal=='cat')[-1,1].forEach(sg=>{const e=mesh(new THREE.ConeGeometry(.06,.12,4),fm2,sg*.12,.2,0,head);e.rotation.z=-sg*.3});
  else if(k.animal=='dog')[-1,1].forEach(sg=>{const e=ball(.06,mt(shadeHex(k.fur,-.3)),sg*.19,.04,-.01,head,.5,1.5,.9);e.rotation.z=sg*.3});
  else [-1,1].forEach(sg=>ball(.055,fm2,sg*.14,.19,0,head,1,1,.6));
  const tl=ball(.06,fm2,0,-.06,-.17,hips,1,1,k.animal=='cat'?3.2:1.6);tl.rotation.x=-.7}
 if(k.wings)[-1,1].forEach(sg=>{const w=mesh(new THREE.ConeGeometry(.17,.5,4),mt(k.wings),sg*.2,.6,-.2,body);w.rotation.set(.35,0,-sg*.7);w.scale.z=.22});
 /* ---- ของประดับแบบสุ่ม ---- */
 if(k.acc<.22){const cp=mt(pick([0x111827,0xdc2626,0x2563eb,0xf59e0b]),{roughness:.7});mesh(new THREE.SphereGeometry(.212,22,8,0,Math.PI*2,0,Math.PI*.42),cp,0,.03,0,head);const brim=mesh(new THREE.CylinderGeometry(.15,.15,.018,22),cp,0,.06,.17,head);brim.scale.z=.85;brim.rotation.x=.14}
 else if(k.acc<.42){const fr=mt(0x111111,{metalness:.5,roughness:.3}),gl=new THREE.MeshStandardMaterial({color:0xbfe3ff,transparent:true,opacity:.25,metalness:.6,roughness:.05});[-.063,.063].forEach(x=>{mesh(new THREE.TorusGeometry(.049,.0055,6,24),fr,x,.013,.192,head);mesh(new THREE.CircleGeometry(.047,20),gl,x,.013,.193,head)});mesh(new THREE.BoxGeometry(.03,.006,.006),fr,0,.022,.196,head)}
 else if(k.acc<.52){const hp=mt(0x1f2937,{roughness:.35,metalness:.2});const band=mesh(new THREE.TorusGeometry(.215,.017,8,28,Math.PI),hp,0,.02,0,head);[-.2,.2].forEach(x=>mesh(new THREE.CylinderGeometry(.065,.065,.06,18),hp,x,0,0,head).rotation.z=Math.PI/2)}
 if(k.acc2>.7){const bm=mt(k.bag,{roughness:.9});const bp=mesh(new THREE.BoxGeometry(.3,.36,.14),bm,0,.36,-.21,body);ball(.15,bm,0,.52,-.21,body,1,.35,.47);mesh(new THREE.BoxGeometry(.18,.12,.05),mt(shadeHex(k.bag,-.25)),0,.26,-.29,body);[-.12,.12].forEach(x=>mesh(new THREE.BoxGeometry(.028,.28,.012),bm,x,.45,.142,body))}
 head.scale.setScalar(1.12);head.position.y+=.012;   /* chibi proportions: bigger head = cuter */
 g.traverse(o=>{if(o.isMesh&&o.material!==fm&&o.material.isMeshStandardMaterial)o.material.flatShading=true});const joints=[];g.traverse(o=>o.isMesh||joints.push(o));torso.userData.live=1;if(!k.noPack)joints.forEach(packVC);joints.forEach(j=>bake(j,1));
 g.scale.setScalar(k.h);return{g,legs,knees,arms,head,body,torso,hips,face:{m:fm,open,closed}}}
const shadeHex=(c,f)=>parseInt(shade(c,f).slice(1),16);
/* ท่าทางแบบนุ่มนวล: ผสมเดิน/ยืน, หายใจ, มองไปมา, กะพริบตา */
const lerp=(a,b,t)=>a+(b-a)*t;
function anim(p,dt,moving,o={}){if(p.f.hero){if(typeof Hero!='undefined')Hero.anim(p,dt,moving,o);return}if(p.f.model){try{return Hum.anim(p,dt,moving,o)}catch(e){console.warn('human anim',e);const old=p.f;p.f=figure(Object.assign({},p.look||randomLook(),{noModel:1}));p.f.g.position.copy(old.g.position);p.f.g.rotation.copy(old.g.rotation);scene.remove(old.g);scene.add(p.f.g);return}}const f=p.f,g=f.g,k=Math.min(1,dt*9);if(p.seed==null)p.seed=Math.random()*10;
 p.wb=lerp(p.wb||0,moving?1:0,Math.min(1,dt*5));const w=p.wb;
 p.ph=(p.ph||0)+dt*(p.v||p.speed||1.2)*5.6*w;const s1=Math.sin(p.ph),c1=Math.cos(p.ph);
 const br=Math.sin(p.t*1.7+p.seed);
 /* โหมดท่าทาง: เดิน / วิ่ง / ย่อ / ลอยกลางอากาศ (ผสมกันแบบนุ่ม) */
 const bl=(n,t,r)=>{p[n]=lerp(p[n]||0,t?1:0,Math.min(1,dt*r));return p[n]};
 const rn=bl('_rn',o.run&&w>.3,6),cr=bl('_cr',o.crouch,9),ai=bl('_ai',o.air,12);
 const amp=(.62+.38*rn)*(1-.45*cr);
 let L0=s1*amp*w-1.05*cr,R0=-s1*amp*w-1.05*cr,aL=-s1*(.55+.45*rn)*w+.04*(1-w)-.55*cr,aR=s1*(.55+.45*rn)*w+.04*(1-w)-.55*cr,fL=-.25*w-.12-1.25*rn-.7*cr,fR=fL,azR=null;
 let kL=w*Math.max(0,Math.sin(p.ph+1.3))*(.85+.6*rn)+.04+2.0*cr,kR=w*Math.max(0,Math.sin(p.ph+Math.PI+1.3))*(.85+.6*rn)+.04+2.0*cr;
 if(ai>.01){L0=lerp(L0,-1.0,ai);R0=lerp(R0,-.25,ai);kL=lerp(kL,1.5,ai);kR=lerp(kR,.6,ai);aL=lerp(aL,-2.5,ai);aR=lerp(aR,-2.2,ai);fL=lerp(fL,-.4,ai);fR=lerp(fR,-.4,ai)}
 if(o.carry){aL=aR=-1.15;fL=fR=-.5}
 if(o.cheer){aL=aR=-2.7+Math.sin(p.t*14)*.25;fL=fR=-.3}
 if(o.wave){const u=Math.max(0,Math.sin(p.t*.9+p.seed));const e=u*u*(3-2*u);aR=lerp(aR,-2.5,e);fR=lerp(fR,-.6,e);azR=.25+Math.sin(p.t*9)*.35*e}
 if(o.type){aL=aR=-.9;fL=fR=-.6+Math.sin(p.t*18)*.05}
 f.legs[0].rotation.x=lerp(f.legs[0].rotation.x,L0,k);f.legs[1].rotation.x=lerp(f.legs[1].rotation.x,R0,k);
 if(f.knees){f.knees[0].rotation.x=lerp(f.knees[0].rotation.x,kL,k);f.knees[1].rotation.x=lerp(f.knees[1].rotation.x,kR,k)}
 f.arms[0].rotation.x=lerp(f.arms[0].rotation.x,aL,k);f.arms[1].rotation.x=lerp(f.arms[1].rotation.x,aR,k);
 f.arms[0].userData.fore.rotation.x=lerp(f.arms[0].userData.fore.rotation.x,fL,k);f.arms[1].userData.fore.rotation.x=lerp(f.arms[1].userData.fore.rotation.x,fR,k);
 f.arms[1].rotation.z=lerp(f.arms[1].rotation.z,azR==null?.07:azR,k);
 const bob=Math.abs(c1)*(.05+.06*rn)*w*(1-ai)+(o.cheer?Math.abs(Math.sin(p.t*7))*.12:0),dip=.36*cr;
 f.body.position.y=.82+bob-dip+br*.004*(1-w);f.hips.position.y=.82+bob-dip;f.body.rotation.y=s1*(.12+.1*rn)*w;f.body.rotation.z=lerp(f.body.rotation.z,Math.sin(p.ph)*.035*w+Math.sin(p.t*.6+p.seed)*.025*(1-w),k);
 f.body.rotation.x=lerp(f.body.rotation.x,.06*w+.22*rn+.38*cr+.12*ai,k);f.torso.scale.y=1+br*.018*(1-w);
 let hy=0,hx=-.04*w;if(!moving){hy=Math.sin(p.t*.45+p.seed)*.35+Math.sin(p.t*1.3+p.seed*2)*.08;hx=Math.sin(p.t*.7+p.seed)*.06}if(o.look!=null)hy=o.look;
 f.head.rotation.y=lerp(f.head.rotation.y,hy-f.body.rotation.y,Math.min(1,dt*3));f.head.rotation.x=lerp(f.head.rotation.x,hx,Math.min(1,dt*3));
 p.bl=(p.bl==null?1+Math.random()*3:p.bl)-dt;const want=p.bl<0?f.face.closed:f.face.open;if(f.face.m.map!==want){f.face.m.map=want;f.face.m.needsUpdate=true}if(p.bl<-.13)p.bl=1.8+Math.random()*3.5}
/* ---------- ระบบลูกค้า ---------- */
const people=[],SLOTS=[[1.55,.7],[.15,.25],[-1.15,-.55]],DOOR_IN=[0,-4.1],DOOR_OUT=[0,-5.9];
const layer=()=>$('bubbles');
function spawn(kind,x,z,look){look=look||randomLook();const f=figure(look),p={kind,f,look,path:[],t:Math.random()*9,speed:1.25+Math.random()*.35,bubble:null,text:'',done:null,face:null,hold:0,gone:false,box:null};f.g.position.set(x,0,z);scene.add(f.g);people.push(p);return p}
function remove(p){p.gone=true;scene.remove(p.f.g);if(!p.f.model)p.f.g.traverse(o=>o.geometry&&o.geometry.dispose());else p.f.mixer.stopAllAction();if(p.bubble)p.bubble.remove();people.splice(people.indexOf(p),1)}
const go=(p,path,done)=>{p.path=path.map(a=>a.slice());p.done=done||null;p.face=null};
const side=()=>Math.random()<.5?-1:1;
const queue=()=>people.filter(p=>p.kind=='cust');
function arrive(){const q=queue();if(q.length>=SLOTS.length)return false;const cu=K.customer(s.money,q.map(p=>p.cu.name[0])),look=randomLook(cu.female),sg=side(),p=spawn('cust',sg*12,-6.1-Math.random()*.7,look);cu.limit=cu.limit||Math.round((300+Math.random()*180)/30)*30;p.cu=cu;p.look=look;p.ready=false;const slot=SLOTS[q.length];
 go(p,[[sg*1.2,-6.1],DOOR_OUT,DOOR_IN,slot],()=>{p.ready=true;p.face=0;p.pat=p.patMax=110+Math.random()*80;chime();if(s.started){say([`${cu.name[0]}เข้าร้านแล้ว! คลิกที่ลูกค้าเพื่อคุย`,`${cu.name[1]} is waiting — click to talk`]);toast(L([`🔔 ${cu.name[0]}รออยู่ที่เคาน์เตอร์`,`🔔 ${cu.name[1]} is at the counter`]))}ui()});ui();return true}
const chime=()=>{tone(988,.18,'sine',.05);tone(784,.3,'sine',.05,.16)};
function reslot(){queue().forEach((p,i)=>{const to=SLOTS[i],end=p.path.length?p.path[p.path.length-1]:null;if(end){p.path[p.path.length-1]=to.slice()}else if(Math.hypot(p.f.g.position.x-to[0],p.f.g.position.z-to[1])>.05){p.ready=false;go(p,[to],()=>{p.ready=true;p.face=0;ui()})}})}
function leave(p,msg){const z=p.f.g.position.z,sg=side(),out=[DOOR_OUT,[sg*1.5,-6.3],[sg*13,-6.5]];p.kind='leaving';p.text=msg||'';p.hold=msg?2.4:0;go(p,z>-4.6?[DOOR_IN,...out]:out.slice(1),()=>remove(p));reslot();ui()}
const accept=p=>leave(p,L([p.cu.female?'ขอบคุณค่ะ เดี๋ยวกลับมารับนะคะ':'ขอบคุณครับ เดี๋ยวกลับมารับนะครับ','Thanks! I\'ll be back to pick it up']));
const decline=p=>leave(p,L(['ไม่เป็นไร ไว้โอกาสหน้า 😢','Oh well, maybe next time 😢']));
/* ลูกค้ากลับมารับเครื่อง */
function deliver(cu,look,done){const sg=side(),p=spawn('pickup',sg*2.6,-6.2,look||randomLook(cu.female));p.speed=1.9;p.cu=cu;
 const pc=showPC(2.75,1.08,1.68,-Math.PI/2,0x00e5ff);p.box=pc;
 go(p,[DOOR_OUT,DOOR_IN,[2.6,-1],[3.35,.7]],()=>{p.face=0;chime();p.text=L([p.cu.female?'ว้าว สวยมากค่ะ! ขอบคุณค่ะ ❤':'ว้าว สวยมากครับ! ขอบคุณครับ ❤','Wow, it looks great! Thank you ❤']);p.cheer=3;setTimeout(done,0);
  p.wait=3.2;p.after=()=>{scene.remove(pc);pc.position.set(0,.82,.36);pc.rotation.y=-Math.PI/2;pc.userData.pc=1;p.f.g.add(pc);p.carry=true;leave(p,L(['บ๊ายบาย 👋','Bye 👋']));p.hold=0}})}
function clear(){while(people.length){const p=people[0];if(p.box&&!p.carry)scene.remove(p.box);remove(p)}tCust=1.2}
/* พนักงานในร้านอื่น ๆ */
ZONES.forEach(z=>{if(!z.keeper)return;const sg=z.face<0?1:-1,f=figure(Object.assign(randomLook(),{acc2:0,noPack:1}));f.g.position.set(z.x+sg*z.keeper[0],0,z.fz+sg*z.keeper[1]);f.g.rotation.y=z.face<0?Math.PI:0;scene.add(f.g);f.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>{if(!x||!x.emissive||KEEPMATS.includes(x))return;if(x.map){x.emissive.set(0xffffff);x.emissiveMap=x.map}else x.emissive.copy(x.color);x.needsUpdate=true;KEEPMATS.push(x)})});KEEPERS.push({f,t:Math.random()*5,speed:1,seed:Math.random()*9})});
/* พนักงาน (ตัวเรา) */
{const me=figure({female:false,skin:0xe0ac84,shirt:0xb3121f,pants:0x222222,hair:0x14100e,h:1});me.g.position.set(2.5,0,2.65);me.g.rotation.y=Math.PI;scene.add(me.g);var seller=me,sellerP={f:me,t:0,speed:1}}
/* เมื่อโมเดลตัวละครหลักโหลดเสร็จ: เปลี่ยนพนักงานร้าน (ตัวที่บังคับได้) เป็นโมเดลจาก Blender */
if(typeof Hero!='undefined')Hero.onReady(()=>{const h=Hero.make();if(!h)return;const old=sellerP.f;h.g.position.copy(old.g.position);h.g.rotation.copy(old.g.rotation);h.g.visible=old.g.visible;scene.remove(old.g);scene.add(h.g);sellerP.f=h;seller=h});
/* เมื่อโมเดลคนจริงโหลดเสร็จ: เปลี่ยนคนที่อยู่ในฉากเป็นแบบใหม่ */
if(typeof Hum!='undefined')Hum.onReady(()=>{
 const swap=(oldF,look)=>{const nf=figure(look);if(!nf.model)return oldF;nf.g.position.copy(oldF.g.position);nf.g.rotation.copy(oldF.g.rotation);
  [...oldF.g.children].filter(c=>c.userData.keep).forEach(c=>nf.g.add(c));scene.remove(oldF.g);scene.add(nf.g);return nf};
 sellerP.f=swap(sellerP.f,{female:false,skin:0xe0ac84,shirt:0xb3121f,pants:0x222222,hair:0x14100e,h:1,acc:1});
 people.forEach(p=>{if(!p.gone){const pc=p.carry&&p.f.g.children.find(c=>c.userData.pc);if(pc)pc.userData.keep=1;p.f=swap(p.f,p.look||randomLook())}})});
/* ---------- กล้อง + คลิก ---------- */
const VIEWS={inside:{t:[0,1,-1.1],r:9.4,th:.28,ph:1.16,lim:[-1.1,1.1,.55,1.45,4,14],pan:[[-5,5],[.3,4],[-4.5,3.5]]},outside:{t:[0,3.4,-5],r:15,th:Math.PI,ph:1.4,lim:[Math.PI-1.1,Math.PI+1.1,.85,1.58,6,22],pan:[[-16,16],[.8,9],[-7,-3]]}};
let view='inside',cur={t:[0,1,-1.1],r:9.4,th:.28,ph:1.16},goal=JSON.parse(JSON.stringify(VIEWS.inside)),drag=null;
const setView=v=>{if(pov)exitPOV();view=v;goal=JSON.parse(JSON.stringify(VIEWS[v]));upper.visible=v=='outside'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* เลื่อนกล้อง (แกน X/Y): คลิกขวาลาก · Shift+ลาก · ลากสองนิ้ว · ปุ่ม WASD/ลูกศร */
function pan(dx,dy){const P=goal.pan;if(!P)return;const k=goal.r*.0016;const rx=Math.cos(cur.th),rz=-Math.sin(cur.th);
 goal.t[0]=clamp(goal.t[0]-dx*k*rx,P[0][0],P[0][1]);goal.t[2]=clamp(goal.t[2]-dx*k*rz,P[2][0],P[2][1]);goal.t[1]=clamp(goal.t[1]+dy*k,P[1][0],P[1][1])}
const ptrs=new Map();
cv.addEventListener('contextmenu',e=>{if(s.view=='shop')e.preventDefault()});
cv.addEventListener('pointerdown',e=>{if(s.view!='shop')return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,pan:e.button==2||e.button==1||e.shiftKey||ptrs.size>1}});
addEventListener('pointermove',e=>{if(!drag||s.view!='shop')return;const prev=ptrs.get(e.pointerId);if(prev){prev.px=prev.x;prev.py=prev.y;prev.x=e.clientX;prev.y=e.clientY}
 if(ptrs.size>1){if(prev)pan((e.clientX-prev.px)/ptrs.size,(e.clientY-prev.py)/ptrs.size);drag.x=e.clientX;drag.y=e.clientY;drag.x0=-1e4;return}
if(pov){pov.yaw-=(e.clientX-drag.x)*.0045;pov.pitch=clamp(pov.pitch-(e.clientY-drag.y)*.0035,-1.2,1.1);drag.x=e.clientX;drag.y=e.clientY;return}
 if(drag.pan||e.shiftKey)pan(e.clientX-drag.x,e.clientY-drag.y);else{const l=goal.lim;goal.th=clamp(goal.th-(e.clientX-drag.x)*.005,l[0],l[1]);goal.ph=clamp(goal.ph-(e.clientY-drag.y)*.004,l[2],l[3])}
 drag.x=e.clientX;drag.y=e.clientY});
addEventListener('pointerup',e=>{ptrs.delete(e.pointerId)},true);addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId)},true);
const held={};addEventListener('keydown',e=>{if(s.view!='shop'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName)||(typeof PC!='undefined'&&PC.isOpen)||(typeof Menu!='undefined'&&Menu.isOpen))return;const k=keyName(e);if(k=='shift')held.shift=1;if(pov){if(k=='escape'){e.stopImmediatePropagation();exitPOV();return}if(k=='v'){pov.third=!pov.third;return}if(k==' '){e.preventDefault();if(!pov.dead&&!s.hurt&&(pov.y||0)<=.001){pov.vy=4.6;tone(330,.08,'triangle',.05)}return}if(k=='f'&&nearPharm()){heal();return}if(k=='f'&&nearBtn()){pressCross();return}if(k=='f'){const c=nearCab();if(c&&typeof Arcade!='undefined'){for(const h in held)delete held[h];Arcade.open(c.id)}return}}if(k=='r'&&!pov&&!e.ctrlKey&&!e.metaKey){camBtn('reset');return}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e','c','control'].includes(k)){held[k]=1;if(k.startsWith('arrow'))e.preventDefault()}});
addEventListener('keyup',e=>{delete held[keyName(e)];if(e.key=='Shift')delete held.shift});addEventListener('blur',()=>{for(const k in held)delete held[k]});
function keyPan(dt){if(s.view!='shop'||pov)return;const v=420*dt;let dx=0,dy=0;if(held.a||held.arrowleft)dx+=v;if(held.d||held.arrowright)dx-=v;if(held.arrowup)dy+=v;if(held.arrowdown)dy-=v;if(dx||dy)pan(dx,dy);
 /* W/S = เดินกล้องเข้าใกล้/ถอยออก ตามทิศที่มอง */
 const fw=(held.w?1:0)-(held.s?1:0);if(fw&&goal.pan){const P=goal.pan,sp=fw*dt*goal.r*.45;goal.t[0]=clamp(goal.t[0]-Math.sin(cur.th)*sp,P[0][0],P[0][1]);goal.t[2]=clamp(goal.t[2]-Math.cos(cur.th)*sp,P[2][0],P[2][1]);goal.r=clamp(goal.r*(1-fw*dt*.35),goal.lim[4],goal.lim[5])}
 if(held.q)goal.th=clamp(goal.th+dt*1.2,goal.lim[0],goal.lim[1]);if(held.e)goal.th=clamp(goal.th-dt*1.2,goal.lim[0],goal.lim[1])}
function camBtn(a){if(a=='reset'){goal=JSON.parse(JSON.stringify(VIEWS[view]));return}const d={l:[90,0],r:[-90,0],u:[0,90],dn:[0,-90]}[a];if(d)pan(d[0],d[1]);else if(a=='in')goal.r=clamp(goal.r*.85,goal.lim[4],goal.lim[5]);else if(a=='out')goal.r=clamp(goal.r*1.18,goal.lim[4],goal.lim[5])}
addEventListener('pointerup',e=>{if(!drag||s.view!='shop')return;const mv=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0);drag=null;if(mv>8||e.target!=cv)return;const r=ray(e,camera);
 for(const p of queue()){if(r.intersectObject(p.f.g,true).length){clearTimeout(clickT);clickT=setTimeout(()=>talk(p),280);return}}
 if(r.intersectObject(backDoor,true).length){goWorkshop();return}
 const xb=r.intersectObjects(btns.map(b=>b.g),true).find(h=>h.object.userData.xbtn);if(xb){pressCross();return}
 const ca=cabHit(r);if(ca&&typeof Arcade!='undefined')Arcade.open(ca)});let clickT=0;
addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('wheel',e=>{if(s.view!='shop')return;e.preventDefault();if(pov){pov.dist=clamp((pov.dist||2.6)*(e.deltaY>0?1.12:.89),1.2,6);if(e.deltaY>0&&!pov.third)pov.third=true;else if(e.deltaY<0&&pov.dist<=1.25)pov.third=false;return}goal.r=clamp(goal.r*(e.deltaY>0?1.1:.9),goal.lim[4],goal.lim[5])},{passive:false});


/* ---------- ไฟถนน: เสาไฟริมทางเท้าทั้งสองฝั่ง + แสงตกกระทบพื้น (เปิดตอนค่ำ) ---------- */
const SL=[];
{const poleM=mt(0x3f4650,{roughness:.6,metalness:.4}),poolTex=tex(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.5,'rgba(255,190,110,.45)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
 const lamp=(x,z,dir)=>{const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,5.4,10),poleM);p.position.y=2.7;p.castShadow=true;g.add(p);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,1.5),poleM);arm.position.set(0,5.3,dir*.7);g.add(arm);const head=new THREE.Mesh(new THREE.BoxGeometry(.32,.12,.6),poleM);head.position.set(0,5.25,dir*1.4);g.add(head);
  const bulb=new THREE.Mesh(new THREE.BoxGeometry(.26,.04,.5),new THREE.MeshBasicMaterial({color:0x555555}));bulb.position.set(0,5.17,dir*1.4);g.add(bulb);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(2.4,5.1,24,1,true),new THREE.MeshBasicMaterial({color:0xffd59a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));cone.position.set(0,2.6,dir*1.4);g.add(cone);
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(6.5,6.5),new THREE.MeshBasicMaterial({map:poolTex,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.set(0,.03,dir*1.4);g.add(pool);
  g.position.set(x,0,z);scene.add(g);SL.push({bulb,cone,pool})};
 [-21,-12.5,11.5,22].forEach(x=>lamp(x,-7.95,-1));[-14,2,18].forEach(x=>lamp(x,-16.1,1))}
let slOn=-1;function streetLamps(n){const on=n>.4?1:0,k=Math.max(0,(n-.3)/.7);SL.forEach(l=>{l.pool.material.opacity=on*.75*k;l.cone.material.opacity=on*.06*k;l.cone.visible=l.pool.visible=on&&k>0});if(on!==slOn){slOn=on;SL.forEach(l=>l.bulb.material.color.setHex(on?0xfff1cf:0x555555))}}

/* ---------- ประตูหลังร้าน (ผนังซ้าย) เชื่อมไปห้องช่าง ---------- */
const BDOOR={x:-5.9,z:2.3};let backDoor,bdPanel,bdOpen=0,backP=null,going=0;
{const g=backDoor=new THREE.Group();g.position.set(BDOOR.x,0,BDOOR.z);g.rotation.y=Math.PI/2;scene.add(g);const fr=mt(0x3b2a1e,{roughness:.6});
 box(-.56,1.12,0,.1,2.24,.16,fr,g);box(.56,1.12,0,.1,2.24,.16,fr,g);box(0,2.28,0,1.22,.12,.16,fr,g);
 const hinge=new THREE.Group();hinge.position.set(-.5,0,.02);g.add(hinge);bdPanel=hinge;
 const pm=World.doorMat('STAFF ONLY',2.16);
  const panel=box(.5,1.08,0,1.0,2.16,.06,pm,hinge);const brass=mt(0xd4af37,{metalness:.85,roughness:.25});box(.88,.83,.045,.075,.28,.02,brass,hinge);box(.88,.89,.085,.04,.04,.07,brass,hinge);box(.8,.89,.115,.2,.04,.035,brass,hinge);
 sign(0,2.62,.09,1.5,.36,0,plate('ห้องช่าง · WORKSHOP',50),768,180);
 /* sign() เพิ่มลง scene โดยตรง จึงขยับให้อยู่เหนือประตู */
 const sg=scene.children[scene.children.length-1];sg.position.set(BDOOR.x+.09,2.62,BDOOR.z);sg.rotation.y=Math.PI/2;
 {const cor=new THREE.Mesh(new THREE.PlaneGeometry(1.14,2.3),new THREE.MeshBasicMaterial({map:tex(64,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#000');gr.addColorStop(1,'#000');c.fillStyle=gr;c.fillRect(0,0,w,h)})}));cor.position.set(0,1.15,.012);g.add(cor)}
 g.traverse(o=>o.userData.bdoor=1)}
const fadeEl=document.createElement('div');fadeEl.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;z-index:55';document.body.appendChild(fadeEl);
function fade(fn){fadeEl.style.opacity=1;setTimeout(()=>{try{fn()}catch(e){console.error(e)}setTimeout(()=>fadeEl.style.opacity=0,80)},360)}
function goWorkshop(){if(going)return;going=1;const p=pov&&pov.p;backP=p||null;tone(240,.12,'triangle',.05);tone(180,.12,'triangle',.04,.1);
 fade(()=>{going=0;if(pov){pov.p.f.g.position.set(-5.2,0,BDOOR.z);exitPOV();if(p===sellerP)sellerP.path=[]}window.setView('bench');if(p&&typeof Deco!='undefined')Deco.walkStart(p.look||null);toast('🔧 '+L(['เข้าห้องช่างหลังร้าน (ประตูอยู่ผนังซ้าย กลับหน้าร้านได้)','Entered the back workshop (door on the left wall leads back)']))})}
function fromWorkshop(){if(going)return;going=1;tone(240,.12,'triangle',.05);
 fade(()=>{going=0;window.setView('shop');setView('inside');let p=backP;backP=null;if(!p&&typeof Deco!='undefined'&&Deco.walking)p=sellerP;if(typeof Deco!='undefined')Deco.walkStop();if(p&&!p.gone){enterPOV(p);p.f.g.position.set(-5.2,0,BDOOR.z);pov.yaw=Math.PI/2;bdOpen=1}if(typeof ui=='function')ui()})}

/* ---------- ทางม้าลาย + ไฟจราจรแบบกดปุ่มข้าม (หน้าร้าน) ---------- */
const XW={x0:-4.4,x1:-1.6,stop:[-5.3,-.7]},SIG={st:'car',t:0,wait:0},sigParts=[],btns=[];
{const white=new THREE.MeshStandardMaterial({color:0xf4f4f4,roughness:.8});
 for(let z=-8.35;z>-15.2;z-=.9){const st=new THREE.Mesh(new THREE.PlaneGeometry(XW.x1-XW.x0,.5),white);st.rotation.x=-Math.PI/2;st.position.set((XW.x0+XW.x1)/2,.022,z);st.receiveShadow=true;scene.add(st)}
 [[XW.stop[0],-9.9],[XW.stop[1],-13.4]].forEach(([x,z])=>{const l=new THREE.Mesh(new THREE.PlaneGeometry(.16,3.2),white);l.rotation.x=-Math.PI/2;l.position.set(x,.022,z);scene.add(l)});
 const poleM=mt(0x2f3640,{roughness:.5,metalness:.5}),boxM=mt(0x1c2128,{roughness:.6});
 const lens=(par,x,y,z,col,ry)=>{const m=new THREE.MeshBasicMaterial({color:0x222222});const c=new THREE.Mesh(new THREE.CircleGeometry(.11,18),m);c.position.set(x,y,z);c.rotation.y=ry;par.add(c);return{m,col}};
 const manTex=(col,walk)=>tex(64,64,(c)=>{c.fillStyle='#111';c.fillRect(0,0,64,64);c.fillStyle=col;c.beginPath();c.arc(32,12,7,0,7);c.fill();c.fillRect(26,21,12,20);
  if(walk){c.save();c.translate(29,40);c.rotate(.45);c.fillRect(-3,0,6,20);c.restore();c.save();c.translate(36,40);c.rotate(-.45);c.fillRect(-3,0,6,20);c.restore()}else{c.fillRect(26,40,5,20);c.fillRect(33,40,5,20)}});
 const pole=(x,z,side)=>{/* side=+1 ฝั่งร้าน (หันหาถนน -z), -1 ฝั่งตรงข้าม */const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,3.6,12),poleM);p.position.y=1.8;p.castShadow=true;g.add(p);
  /* ไฟรถ: หันหารถที่วิ่งเข้ามา */const fx=side>0?-1:1;const hb=new THREE.Mesh(new THREE.BoxGeometry(.3,.95,.32),boxM);hb.position.set(fx*.0,3.25,0);g.add(hb);
  const ry=fx<0?-Math.PI/2:Math.PI/2,car=[lens(g,fx*.16,3.55,0,0xff2a2a,ry),lens(g,fx*.16,3.25,0,0xffc400,ry),lens(g,fx*.16,2.95,0,0x22e05a,ry)];car.forEach(l=>l.c=1);
  /* ไฟคนข้าม: หันข้ามถนน */const pz=side>0?-1:1,ph=new THREE.Mesh(new THREE.BoxGeometry(.34,.62,.24),boxM);ph.position.set(0,2.3,pz*.12);g.add(ph);
  const red=new THREE.MeshBasicMaterial({map:manTex('#ff3b3b',0)}),grn=new THREE.MeshBasicMaterial({map:manTex('#2bff7a',1)}),off=new THREE.MeshBasicMaterial({color:0x151515});
  const pr=new THREE.Mesh(new THREE.PlaneGeometry(.26,.26),red),pg=new THREE.Mesh(new THREE.PlaneGeometry(.26,.26),off);[pr,pg].forEach((m,i)=>{m.position.set(0,2.45-i*.29,pz*.245);m.rotation.y=pz>0?0:Math.PI;g.add(m)});
  /* ปุ่มกดข้าม: หันหาทางเท้า */const bz=-pz,bb=new THREE.Mesh(new THREE.BoxGeometry(.2,.32,.12),mt(0xf5c400,{roughness:.5}));bb.position.set(0,1.1,bz*.12);g.add(bb);
  const bt=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.05,16).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xff4444}));bt.position.set(0,1.12,bz*.19);g.add(bt);
  const lb=new THREE.Mesh(new THREE.PlaneGeometry(.18,.08),new THREE.MeshBasicMaterial({map:tex(128,56,(c)=>{c.fillStyle='#f5c400';c.fillRect(0,0,128,56);c.fillStyle='#111';c.font='bold 24px sans-serif';c.textAlign='center';c.fillText('กดข้าม',64,36)})}));lb.position.set(0,1.21,bz*.181);lb.rotation.y=bz>0?0:Math.PI;g.add(lb);
  [bb,bt,lb].forEach(o=>o.userData.xbtn=1);btns.push({x,z:z+bz*.4,mesh:bt,g});sigParts.push({car,pr,pg,red,grn,off})};
 pole(-4.9,-7.95,1);pole(-1.1,-15.55,-1)}
function pressCross(){if(SIG.st!='car'||SIG.wait>0){tone(700,.04,'square',.03);return}SIG.wait=1.2;btns.forEach(b=>b.mesh.material.color.setHex(0xffffff));tone(880,.06,'square',.05);tone(660,.06,'square',.05,.1);
 toast('🚦 '+L(['กดปุ่มแล้ว รอสัญญาณไฟเขียวสำหรับคนข้าม','Button pressed — wait for the walk signal']))}
function sigTick(dt){if(SIG.wait>0){SIG.wait-=dt;if(SIG.wait<=0){SIG.st='yellow';SIG.t=2}}else if(SIG.st!='car'){SIG.t-=dt;
  if(SIG.t<=0){if(SIG.st=='yellow'){SIG.st='allred';SIG.t=1}else if(SIG.st=='allred'){SIG.st='ped';SIG.t=7;tone(1000,.08,'square',.04)}else if(SIG.st=='ped'){SIG.st='pflash';SIG.t=2.5}else{SIG.st='car';btns.forEach(b=>b.mesh.material.color.setHex(0xff4444))}}}
 const T=performance.now()/1000,blink=Math.floor(T*3)%2==0;
 sigParts.forEach(sp=>{const on=SIG.st=='car'?2:SIG.st=='yellow'?1:0;sp.car.forEach((l,i)=>l.m.color.setHex(i==on?l.col:0x222222));
  const walk=SIG.st=='ped'||(SIG.st=='pflash'&&blink);sp.pr.material=walk||SIG.st=='pflash'?sp.off:sp.red;sp.pg.material=walk?sp.grn:sp.off});
 if(SIG.st=='ped'&&Math.floor(T*4)%4==0&&!sigTick.b){sigTick.b=1;tone(1300,.03,'square',.025)}if(Math.floor(T*4)%4!=0)sigTick.b=0}
const HEAL=500;   /* ค่ารักษาที่ร้านยา */
const nearPharm=()=>{if(!pov||pov.dead||!s.hurt)return null;const g=pov.p.f.g;return ZONES.find(Z=>Z.type=='ร้านยา'&&Math.abs(g.position.x-Z.x)<Z.w/2&&(g.position.z-Z.fz)*-Z.face>.3)||null};
function heal(){if(!s.hurt)return;const fee=Math.min(HEAL,Math.max(0,s.money));s.money-=fee;s.hurt=0;tone(660,.08,'triangle',.05);tone(990,.12,'triangle',.05,.1);
 if(typeof toast=='function')toast(L(['💊 รักษาแล้ว หายเจ็บ! จ่าย ฿'+fee.toLocaleString(),'💊 Treated, all better! Paid ฿'+fee.toLocaleString()]));if(typeof save=='function')save();if(typeof ui=='function')ui()}
/* s.hurt: 0 = fine, 1 = just hit ... 2 = worst. Unpaid injuries get worse over 3 min of walking: slower, pulsing blackout + blur, slight stagger */
const WORSEN=180;let hurtV=null,hurtT=0;function hurtFX(){const now=performance.now()/1000,dt=Math.min(.1,now-(hurtT||now));hurtT=now;
 if(s.hurt&&pov&&!pov.dead)s.hurt=Math.min(2,s.hurt+dt/WORSEN);
 const on=!!(s.hurt&&s.view=='shop'),cv=document.getElementById('cv');if(!hurtV){if(!on)return;const st=document.querySelector('.stage');if(!st)return;hurtV=document.createElement('div');hurtV.style.cssText='position:absolute;inset:0;pointer-events:none;transition:opacity .6s';st.insertBefore(hurtV,cv?cv.nextSibling:null)}   /* right after the canvas: hint, bubbles and timer stay readable on top */
 hurtV.style.opacity=on?'1':'0';if(!on){if(cv&&cv.style.filter)cv.style.filter='';return}
 const sev=s.hurt-1,pl=Math.sin(now*2.2)*.5+.5,dark=(.15+.5*sev+.25*sev*pl).toFixed(2),r=Math.round(58-30*sev);
 hurtV.style.background=`radial-gradient(ellipse at center,transparent ${r}%,rgba(${Math.round(140*(1-sev))},0,0,${dark}) ${r+30}%,rgba(0,0,0,${Math.min(.95,+dark+.15)}))`;
 if(cv)cv.style.filter=sev>.05?`blur(${(sev*pl*2.5).toFixed(1)}px) brightness(${(1-.25*sev*pl).toFixed(2)})`:''}
const nearBtn=()=>{if(!pov)return null;const g=pov.p.f.g;return btns.find(b=>Math.hypot(g.position.x-b.x,g.position.z-b.z)<1.2)||null};

/* ---------- ร้านตู้เกม 16-bit (ตึกข้าง ๆ ด้านซ้าย) — คลิกที่ตู้เพื่อเล่นได้จริง ---------- */
const cabs=[],ARC_X=-9.15;
{const fac=new THREE.Mesh(new THREE.PlaneGeometry(5.9,3.0),new THREE.MeshBasicMaterial({map:tex(512,260,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a0b2e');g.addColorStop(1,'#07030f');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle='rgba(236,72,153,.35)';c.lineWidth=2;for(let x=-200;x<w+200;x+=34){c.beginPath();c.moveTo(w/2+(x-w/2)*.35,150);c.lineTo(x,h);c.stroke()}for(let y=150;y<h;y+=(y-140)*.35+4){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  ['#ff4d6d','#4cc9f0','#ffd166','#06d6a0','#c77dff','#ff9f1c'].forEach((col,i)=>{const x=24+i*80;c.fillStyle='#120818';c.fillRect(x,70,54,120);c.fillStyle=col;c.globalAlpha=.85;c.fillRect(x+7,84,40,32);c.globalAlpha=1;c.fillStyle=col;c.fillRect(x+4,72,46,8);c.fillStyle='#2a1838';c.fillRect(x+2,124,50,12)});
  c.font=`bold 30px ${World.FT}`;c.textAlign='center';c.shadowColor='#22d3ee';c.shadowBlur=16;c.fillStyle='#a5f3fc';c.fillText('GAME ZONE · ตู้เกม',w/2,44);c.shadowBlur=0;
  c.strokeStyle='#ec4899';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6)}),toneMapped:false}));fac.position.set(ARC_X,1.5,-5.035);fac.rotation.y=Math.PI;scene.add(fac);
 const neon=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.82),new THREE.MeshBasicMaterial({transparent:true,map:tex(1024,184,(c,w,h)=>{c.fillStyle='#0a0612';c.beginPath();c.roundRect?c.roundRect(4,4,w-8,h-8,40):c.rect(4,4,w-8,h-8);c.fill();
  c.lineWidth=8;c.strokeStyle='#ec4899';c.shadowColor='#ec4899';c.shadowBlur=24;c.stroke();c.textAlign='center';c.textBaseline='middle';c.font=`900 92px ${World.FT}`;c.fillStyle='#fdf4ff';c.shadowColor='#d946ef';c.fillText('ARCADE',w/2-150,h/2+4);
  c.font=`900 70px ${World.FT}`;c.fillStyle='#67e8f9';c.shadowColor='#22d3ee';c.fillText('16-BIT',w/2+250,h/2+4)}),toneMapped:false}));neon.position.set(ARC_X,3.85,-5.06);neon.rotation.y=Math.PI;scene.add(neon);
 const ART={beat:['#ff4d6d','#3b1878','BEAT LANES'],maze:['#38b764','#141a5c','BYTE MUNCHER'],plat:['#41a6f6','#b4532a','PIXEL TECH'],tetro:['#22d3ee','#7e22ce','NEON BLOCKS'],fight:['#f43f5e','#1e1b4b','NEON CLASH']};
 [['beat',-11.15],['maze',-10.15],['plat',-9.15],['tetro',-8.15],['fight',-7.15]].forEach(([id,x])=>{const [c1,c2,title]=ART[id],g=new THREE.Group();
  const body=mt(0x15121f,{roughness:.55}),sideM=mt(0xffffff,{map:tex(64,160,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<6;i++)c.fillRect(0,20+i*22,w,4);c.fillStyle='#0b0b12';c.fillRect(0,h-26,w,26)}),roughness:.6});
  const shell=new THREE.Mesh(new THREE.BoxGeometry(.8,1.9,.72),[sideM,sideM,body,body,body,body]);shell.position.y=.95;shell.castShadow=true;g.add(shell);
  const scv=document.createElement('canvas');scv.width=128;scv.height=112;const sctx=scv.getContext('2d'),stx=new THREE.CanvasTexture(scv);stx.magFilter=THREE.NearestFilter;stx.minFilter=THREE.NearestFilter;
  const bez=new THREE.Mesh(new THREE.BoxGeometry(.7,.6,.06),mt(0x050507));bez.position.set(0,1.34,.36);bez.rotation.x=-.12;g.add(bez);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.6,.5),new THREE.MeshBasicMaterial({map:stx,toneMapped:false}));scr.position.set(0,1.34,.395);scr.rotation.x=-.12;g.add(scr);
  const mq=new THREE.Mesh(new THREE.PlaneGeometry(.78,.24),new THREE.MeshBasicMaterial({map:tex(256,80,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,0);gr.addColorStop(0,c2);gr.addColorStop(.5,c1);gr.addColorStop(1,c2);c.fillStyle=gr;c.fillRect(0,0,w,h);c.font=`bold 30px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.shadowColor='#000';c.shadowBlur=6;c.fillText(title,w/2,h/2)}),toneMapped:false}));
  mq.position.set(0,1.79,.365);g.add(mq);
  const cp=new THREE.Mesh(new THREE.BoxGeometry(.8,.08,.34),mt(0x1f1b2e));cp.position.set(0,.98,.47);cp.rotation.x=.3;g.add(cp);
  const stick=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.12,6),mt(0x222222));stick.position.set(-.2,1.06,.48);g.add(stick);const ball=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),mt(0xe11d48));ball.position.set(-.2,1.12,.48);g.add(ball);
  [0xfde047,0x22d3ee,0xf472b6].forEach((cl,i)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.03,12),new THREE.MeshBasicMaterial({color:cl}));b.position.set(.04+i*.09,1.02,.5-i*.01);b.rotation.x=.3;g.add(b)});
  const coin=new THREE.Mesh(new THREE.PlaneGeometry(.18,.24),new THREE.MeshBasicMaterial({map:tex(64,86,(c,w,h)=>{c.fillStyle='#222';c.fillRect(0,0,w,h);c.fillStyle='#f97316';c.fillRect(20,18,24,30);c.fillStyle='#fff';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('25¢',w/2,70)})}));coin.position.set(0,.5,.362);g.add(coin);
  g.position.set(x,0,-5.45);g.rotation.y=Math.PI;g.userData.arcade=id;scene.add(g);cabs.push({g,id,sctx,stx,t:Math.random()*.15})})}
let cabT=0;function cabTick(dt,T){if((cabT-=dt)>0||typeof Arcade=='undefined')return;cabT=.12;cabs.forEach(c=>{Arcade.attract(c.id,c.sctx,T+c.t*20);c.stx.needsUpdate=true})}
function cabHit(r){const h=r.intersectObjects(cabs.map(c=>c.g),true)[0];if(!h)return null;let o=h.object;while(o&&!o.userData.arcade)o=o.parent;return o?o.userData.arcade:null}
function nearCab(){if(!pov)return null;const g=pov.p.f.g;let best=null,bd=1.5;cabs.forEach(c=>{const d=Math.hypot(g.position.x-c.g.position.x,g.position.z-(-6.1));if(d<bd){bd=d;best=c}});return best}
/* ---------- มุมมอง POV: ดับเบิลคลิกที่คน (หรือกดปุ่ม 🎮) เพื่อเข้าไปบังคับเดิน ---------- */
const OBST=[[-3.4,-4.2,1.3,.4],[3.4,-4.2,1.3,.4],[-2.9,1.1,.9,.5],[5.35,-1.4,.45,2.2],[-5.72,-1.4,.25,2.3],[2.4,1.75,1.7,.43],[-5.4,3.4,.3,.3],[5.4,2.6,.3,.3],[5.4,-4.3,.3,.3]];
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(12,9.6),mt(0xf4f1ea,{roughness:.95}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,3.8,-.25);ceil.visible=false;ceil.userData.live=1;scene.add(ceil);
let pov=null;const SELL_HOME=[2.5,2.65];
const SHOPZ={x:0,w:11.98,fz:-5,face:-1,id:9.3,door:.85,obst:OBST};
function canStand(x,z){const R=.24;
 if(x<-5.3&&x>-6.6&&Math.abs(z-BDOOR.z)<.42&&z>-4)return true;
 for(const Z of [SHOPZ,...ZONES]){if(Math.abs(x-Z.x)>Z.w/2)continue;const dz=(z-Z.fz)*-Z.face;if(dz<=-(.15+R))continue;
  if(dz<.15+R)return Math.abs(x-Z.x)<Z.door-R*.4;                       /* ช่องประตู */
  if(Z===SHOPZ&&x<-5.3&&x>-6.6&&Math.abs(z-BDOOR.z)<.42)return true;             /* ประตูหลังร้าน */
  if(Math.abs(x-Z.x)>Z.w/2-R-.08||dz>Z.id-R)return false;
  return !Z.obst.some(([ox,oz,hx,hz])=>Math.abs(x-ox)<hx+R&&Math.abs(z-oz)<hz+R)}
 if(x>-11.65&&x<-6.65&&z>-5.98)return false;            /* ตู้เกม */
 return Math.abs(x)<26&&z<-5.03-R&&z>-17.98+R}
function enterPOV(p){if(!p||p.gone)return;if(pov)exitPOV();if(p!==sellerP)sellerP.path=[];
 pov={p,yaw:p.f.g.rotation.y,pitch:-.08,third:false,dist:2.6,saved:{path:p.path||[],done:p.done||null,ready:p.ready}};
 p.path=[];p.done=null;p.ctl=true;ceil.visible=true;upper.visible=true;
 toast('🎮 '+L(['กำลังบังคับตัวละคร · WASD เดิน · Shift วิ่ง · ลากเมาส์เพื่อมอง · V สลับมุมมอง · Esc ออก','Controlling a character · WASD walk · Shift run · drag to look · V switch view · Esc exit']));if(typeof ui=='function')ui()}
function bridge(p,pts){if(!pts.length)return pts;const inP=p.f.g.position.z>-5,inT=pts[0][1]>-5;return inP==inT?pts:inP?[DOOR_IN,DOOR_OUT,...pts]:[[clamp(p.f.g.position.x,-1,1)*.5,-6],DOOR_OUT,DOOR_IN,...pts]}
function exitPOV(){if(!pov)return;const {p,saved}=pov;pov=null;p.ctl=false;p.f.g.visible=true;ceil.visible=false;upper.visible=view=='outside';
 if(!p.gone){if(p===sellerP){sellerP.path=bridge(p,[[4.45,.9],[4.45,2.65],SELL_HOME])}
  else if(saved.path.length)go(p,bridge(p,saved.path),saved.done);
  else if(p.kind=='cust'&&saved.ready){const i=queue().indexOf(p),sl=SLOTS[Math.max(0,i)];p.ready=false;go(p,bridge(p,[sl]),()=>{p.ready=true;p.face=0;if(typeof ui=='function')ui()})}
  else if(p.kind=='walk'){const sg=p.f.g.position.x>0?1:-1;go(p,bridge(p,[[sg*14,-6.4]]),()=>remove(p))}}
 if(typeof ui=='function')ui()}
function st_flash(){const f=document.getElementById('flash');if(f){f.className='on';setTimeout(()=>f.className='',200)}}
function respawn(exit){if(!pov)return;const p=pov.p,g=p.f.g,f=p.f;pov.dead=null;pov.y=0;pov.vy=0;g.position.set(.5,0,-6.3);g.rotation.set(0,Math.PI,0);[...f.legs,...(f.knees||[]),...f.arms,...f.arms.map(a=>a.userData.fore),f.head,f.body].forEach(o=>{if(o){o.rotation.set(0,0,0)}});f.arms.forEach((a,i)=>a.rotation.z=i?.09:-.09);pov.yaw=Math.PI;pov.third=false;pov.dist=2.6;if(exit)exitPOV()}
function togglePOV(){if(pov)exitPOV();else enterPOV(sellerP)}
const nearDoor=g=>Math.abs(g.position.x)<1.7&&g.position.z>-6.4&&g.position.z<-3.6;
function povTick(dt){if(!pov)return false;const p=pov.p,g=p.f.g;if(p.gone){exitPOV();return false}
 if(pov.dead){const d=pov.dead,f=p.f;d.t-=dt;
  /* ragdoll: ลำตัวลอย หมุน 3 แกน เด้งพื้น ไถล แขนขาเหวี่ยงแบบไร้แรง แล้วค่อยนิ่ง */
  /* real rigid-body ragdoll: body = box (8 corner contacts with impulses, restitution + friction), limbs = loose damped springs kicked by every impact */
  if(!d.q){d.q=g.quaternion.clone();d.c=new THREE.Vector3(g.position.x,g.position.y+.8,g.position.z);d.v=new THREE.Vector3(d.vx,d.vy,d.vz);d.w=new THREE.Vector3(d.wx,d.wy,d.wz);d.air=1;d.tt=0}
  {const N=4,h=dt/N,IINV=4,r=new THREE.Vector3(),vp=new THREE.Vector3(),m=new THREE.Quaternion();d.tt-=dt;let any=0;
   for(let st=0;st<N;st++){d.v.y-=16*h;d.c.addScaledVector(d.v,h);m.set(d.w.x*h/2,d.w.y*h/2,d.w.z*h/2,0).multiply(d.q);d.q.set(d.q.x+m.x,d.q.y+m.y,d.q.z+m.z,d.q.w+m.w).normalize();
    let hit=0,pen=0;
    for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1]){r.set(sx*.25,sy*.8,sz*.15).applyQuaternion(d.q);const py=d.c.y+r.y;if(py>=0)continue;hit++;pen=Math.max(pen,-py);
     vp.copy(d.w).cross(r).add(d.v);
     if(vp.y<0){const j=-(1+(vp.y<-2?.4:.1))*vp.y/(1+(r.x*r.x+r.z*r.z)*IINV*.5);d.v.y+=j*.6;d.w.x+=-r.z*j*IINV*.6;d.w.z+=r.x*j*IINV*.6;
      const tl=Math.hypot(vp.x,vp.z);if(tl>1e-3){const jt=Math.min(.7*j,tl*.4),tx=-vp.x/tl*jt,tz=-vp.z/tl*jt;d.v.x+=tx*.5;d.v.z+=tz*.5;d.w.y+=(r.z*tx-r.x*tz)*IINV*.3}
      if(j>1.2){any=Math.max(any,j);if(d.tt<=0&&j>2.5){d.tt=.18;tone(60+Math.random()*40,.14,'sine',Math.min(.2,.04*j))}}}}
    if(hit){d.c.y+=pen;d.air=0;const sl=Math.hypot(d.v.x,d.v.y,d.v.z)<.6&&d.w.length()<1.2;const k=sl?1-9*h:1-2.5*h;d.v.x*=k;d.v.z*=k;d.w.multiplyScalar(sl?1-7*h:1-1.6*h)}else{d.air=1;d.w.multiplyScalar(1-.15*h)}}
   if(any>1.5)d.kick(Math.min(1,any/7));
   g.quaternion.copy(d.q);g.position.copy(d.c).sub(r.set(0,.8,0).applyQuaternion(d.q));pov.y=g.position.y}
  d.J.forEach(j=>{j.v+=(-(j.a-j.rest)*6-j.v*1.5)*dt+(d.air?Math.sin(d.t*9+j.ph)*14*dt:0);j.a+=j.v*dt;j.a=Math.max(j.lo,Math.min(j.hi,j.a));j.o.rotation[j.ax]=j.a});
  g.visible=true;pov.third=true;
  if(d.t<=0&&!d.shown){d.shown=1;if(typeof modal=='function')modal(`<b style="font-size:26px;color:#f87171">💥 GAME OVER</b><p>${L(['โดนรถชน! บาดเจ็บ เดินช้าลง วิ่งและกระโดดไม่ได้ ไปรักษาที่ร้านยาข้างร้านเรา ค่ารักษา ฿'+HEAL+' 💊<br>ข้ามถนนต้องกดปุ่มที่เสาไฟแล้วรอไฟเขียวนะ 🚦','Hit by a car! You are hurt: slower, no running or jumping. Get treated at the pharmacy next door for ฿'+HEAL+' 💊<br>Press the crossing button and wait for the walk signal 🚦'])}</p><div class="center"><button class="go" onclick="unmodal();Shop.respawn()">🔄 ${L(['เกิดใหม่หน้าร้าน','Respawn at the shop'])}</button> <button onclick="unmodal();Shop.respawn(1)">${L(['ออกจาก POV','Exit POV'])}</button></div>`)}
  return false}
 pov.vy=(pov.vy||0)-14*dt;pov.y=Math.max(0,(pov.y||0)+pov.vy*dt);if(pov.y==0)pov.vy=0;g.position.y=pov.y;
 for(const c of cars){if(Math.abs(g.position.x-c.g.position.x)<1.55&&Math.abs(g.position.z-c.g.position.z)<.8&&pov.y<1.05&&c.sp>.4){const dir=Math.sign(c.v);
  const f=p.f,R=(a,b)=>a+Math.random()*(b-a),J=[];
  const jt=(o,ax,lo,hi,rest)=>{if(o)J.push({o,ax,a:o.rotation[ax],v:R(-14,14),lo,hi,rest,ph:R(0,6)})};
  if(!f.hero){f.legs.forEach(l=>{jt(l,'x',-1.6,1.6,R(-.6,.6));jt(l,'z',-.7,.7,R(-.4,.4))});(f.knees||[]).forEach(k=>jt(k,'x',0,2.2,R(.2,1.4)));
  f.arms.forEach(a=>{jt(a,'x',-3,1.5,R(-2.2,.6));jt(a,'z',-1.6,1.6,R(-1.2,1.2));jt(a.userData.fore,'x',-2.2,0,R(-1.6,-.2))});jt(f.head,'x',-.8,.8,R(-.5,.5));jt(f.head,'z',-.6,.6,R(-.4,.4));jt(f.body,'z',-.5,.5,R(-.3,.3));}
  s.hurt=1;pov.dead={t:3,vx:dir*(c.sp*2.2+4),vy:R(7,9),vz:R(-2.5,2.5),wx:R(-9,9),wy:R(-6,6),wz:-dir*R(6,11),J,kick(k){J.forEach(j=>j.v+=R(-10,10)*k)}};pov.third=true;pov.dist=4;st_flash();const a=0;tone(90,.5,'sawtooth',.18,.3);tone(160,.25,'square',.12,.5);tone(1200,.3,'sawtooth',.05,.2,.05);return false}}
 const f=(held.w||held.arrowup?1:0)-(held.s||held.arrowdown?1:0),r=(held.d||held.arrowright?1:0)-(held.a||held.arrowleft?1:0);
 if(held.q)pov.yaw+=dt*1.8;if(s.hurt>1.1&&(f||r))pov.yaw+=Math.sin(performance.now()/650)*(s.hurt-1)*.6*dt;   /* stagger */if(held.e)pov.yaw-=dt*1.8;
 const crouch=!!(held.c||held.control),run=!!held.shift&&!crouch&&!s.hurt;
 let moving=false;if(f||r){const sp=(crouch?.75:run?3.6:1.6)*(s.hurt?.55-.3*(s.hurt-1):1)*dt,fx=Math.sin(pov.yaw),fz=Math.cos(pov.yaw),len=Math.hypot(f,r);
  const mx=(fx*f-fz*r)/len*sp,mz=(fz*f+fx*r)/len*sp,x=g.position.x,z=g.position.z;
  if(canStand(x+mx,z))g.position.x+=mx;if(canStand(g.position.x,z+mz))g.position.z+=mz;moving=Math.hypot(g.position.x-x,g.position.z-z)>sp*.2;
  if(pov.third)turn(g,Math.atan2(mx,mz),dt*1.5)}
 if(!pov.third)g.rotation.y=pov.yaw;else if(!moving)turn(g,pov.yaw,dt*.6);
 if(g.position.x<-5.78&&Math.abs(g.position.z-BDOOR.z)<.5&&!going)goWorkshop();
 g.visible=pov.third;p.v=crouch?.75:run?3.6:1.6;pov.crouch=crouch;anim(p,dt,moving,{carry:p.carry,run,crouch,air:pov.y>.02});return nearDoor(g)}
function povCam(){const g=pov.p.f.g,sc=g.scale.y||1,fx=Math.sin(pov.yaw),fz=Math.cos(pov.yaw),cp=Math.cos(pov.pitch);
 const eye=new THREE.Vector3(g.position.x+fx*.14,(pov.crouch?1.12:1.55)*sc+g.position.y,g.position.z+fz*.14),look=new THREE.Vector3(fx*cp,Math.sin(pov.pitch),fz*cp);
 if(pov.third){const d=pov.dist,tgt=new THREE.Vector3(g.position.x,1.45*sc+g.position.y,g.position.z);let back=tgt.clone().addScaledVector(look,-d);back.y+=.35;
  /* อย่าให้กล้องทะลุผนัง/เพดาน */
  if(g.position.z>-4.85&&Math.abs(g.position.x)<6.2){back.x=clamp(back.x,-5.6,5.6);back.z=clamp(back.z,-4.7,4.2);back.y=clamp(back.y,.4,3.6)}else{back.y=Math.max(.4,back.y);
   /* inside a neighbour's shop: keep the camera between its walls, ceiling and door (else it clips through and the view jumps) */
   const Z=ZONES.find(q=>Math.abs(g.position.x-q.x)<q.w/2&&(g.position.z-q.fz)*-q.face>.4&&(g.position.z-q.fz)*-q.face<q.id);
   if(Z){const sg=-Z.face,d=clamp((back.z-Z.fz)*sg,.25,Z.id-.25);back.z=Z.fz+d*sg;back.x=clamp(back.x,Z.x-Z.w/2+.3,Z.x+Z.w/2-.3);back.y=clamp(back.y,.4,Z.gh-.3)}}
  camera.position.copy(back);camera.lookAt(tgt.addScaledVector(look,1.5))}
 else{camera.position.copy(eye);camera.lookAt(eye.add(look))}
 if(camera.fov!=70){camera.fov=70;camera.updateProjectionMatrix()}}
cv.addEventListener('dblclick',e=>{if(s.view!='shop')return;clearTimeout(clickT);const r=ray(e,camera);let best=null,bd=1e9;
 for(const p of [...people.filter(p=>!p.gone),sellerP,...KEEPERS]){if(pov&&pov.p===p)continue;const h=r.intersectObject(p.f.g,true)[0];if(h&&h.distance<bd){bd=h.distance;best=p}}
 if(best)enterPOV(best)});
/* ---------- อัปเดต ---------- */
let tCust=1.2,tWalk=.5,tLook=8,doorOpen=0,clkT=0;const v=new THREE.Vector3();
function update(dt,T){
 envTick(dt,T);fadeOpp(dt);keyPan(dt);cabTick(dt,T);
 if(s.started&&!holdTime()){s.clock+=dt/HOUR;if(s.open&&s.clock>=CLOSE)closeShop(true);if(s.clock>=24+OPEN)newDay()}
 if(s.started&&s.open&&s.clock<CLOSE-.3){const h=s.clock,busy=(h>11.5&&h<13.5)||(h>17&&h<19)?.75:1;if((tCust-=dt)<=0){
  /* ลูกค้ามาทีละคน ห่างกันพอสมควร: ถ้ามีคนรออยู่แล้วโอกาสที่คนใหม่จะเข้ามาน้อยลงมาก */
  const n=queue().length,chance=n==0?1:n==1?.25:.05;
  if(Math.random()<chance&&arrive())tCust=(55+Math.random()*75)*busy*(s.job?1.3:1);else tCust=15+Math.random()*15}}
 light();if((clkT-=dt)<=0){clkT=.25;const e=document.getElementById('clk');if(e){const h=s.clock%24,ic=h>=6.5&&h<18.5?'☀️':h>=18.5&&h<19.6?'🌇':'🌙',t=`${ic} ${L(['วันที่','Day'])} ${s.day} · ${hhmm()}`;if(e.textContent!=t)e.textContent=t}
  const b=document.getElementById('opn');if(b){const t=s.open?'🔓 '+L(['เปิดอยู่','Open']):'🔒 '+L(['ปิดอยู่','Closed']);if(b.textContent!=t){b.textContent=t;b.className=s.open?'opn on':'opn off'}}}
 if((tWalk-=dt)<=0){tWalk=2.5+Math.random()*4;if(people.filter(p=>p.kind=='walk').length<4){const sg=side(),z=-5.9-Math.random()*1.6,p=spawn('walk',sg*14,z);go(p,[[-sg*14,z]],()=>remove(p))}}
 if((tLook-=dt)<=0){tLook=20+Math.random()*20;if(!people.some(p=>p.kind=='look')){const sg=side(),p=spawn('look',sg*10,-6.3);go(p,[[sg,-6.2],DOOR_OUT,DOOR_IN,[-2.4,-3],[-4.7,-1.4]],()=>{p.face=-Math.PI/2;p.text='🤔';p.wait=5;p.after=()=>{p.text='';go(p,[[-2.4,-3],DOOR_IN,DOOR_OUT,[-sg*13,-6.4]],()=>remove(p))}})}}
 let near=false;
 for(const p of people.slice()){if(p.gone)continue;const g=p.f.g;p.t+=dt;let moving=false;if(p.ctl){if(nearDoor(g))near=true;continue}
  if(p.path.length){const [tx,tz]=p.path[0],dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);p.v=lerp(p.v==null?p.speed*.4:p.v,p.speed*(p.path.length==1&&p.kind!='walk'?Math.max(.35,Math.min(1,d/.8)):1),Math.min(1,dt*3));const step=p.v*dt;
   if(d<=step){g.position.x=tx;g.position.z=tz;p.path.shift();if(!p.path.length){p.v=p.speed*.4;const f=p.done;p.done=null;f&&f();if(p.gone)continue}}else{g.position.x+=dx/d*step;g.position.z+=dz/d*step;moving=true;turn(g,Math.atan2(dx,dz),dt)}}
  if(!moving&&p.face!==null)turn(g,p.face,dt);
  if(p.cheer>0)p.cheer-=dt;
  anim(p,dt,moving,{carry:p.carry,cheer:p.cheer>0,wave:p.kind=='cust'&&p.ready&&!moving});
  if(p.hold>0&&(p.hold-=dt)<=0)p.text='';
  if(p.wait>0&&(p.wait-=dt)<=0){const f=p.after;p.after=null;f&&f()}
  /* ความอดทนของลูกค้าในคิว: หมดแล้วเดินออกจากร้าน */
  if(p.kind=='cust'&&p.ready&&p.pat!=null&&!holdTime()){p.pat-=dt;if(p.pat<=0){p.pat=null;const nm=L(p.cu.name);
   leave(p,L([p.cu.female?'รอนานเกินไปแล้วค่ะ ไปร้านอื่นดีกว่า 😤':'รอนานเกินไปแล้วครับ ไปร้านอื่นดีกว่า 😤','Waited too long — going elsewhere 😤']));
   toast('😤 '+nm+L([' รอนานเกินไปจนเดินออกจากร้าน',' got tired of waiting and left']));s.today.lost++;tone(220,.25,'sawtooth',.04);if(p.gone)continue}}
  if(!p.gone&&Math.abs(g.position.x)<1.7&&g.position.z>-6.4&&g.position.z<-3.6)near=true}
 if(povTick(dt))near=true;if(sellerP.path&&sellerP.path.length&&!sellerP.ctl&&nearDoor(sellerP.f.g))near=true;
 const was=doorOpen;doorOpen+=((near?1:0)-doorOpen)*Math.min(1,dt*6);doors.forEach(d=>d.g.position.x=d.sg*(.55+doorOpen*1.02));
 sigTick(dt);{const pg=pov&&pov.p.f.g,near=pg&&Math.hypot(pg.position.x-BDOOR.x,pg.position.z-BDOOR.z)<1.8;bdOpen+=((near?1:0)-bdOpen)*Math.min(1,dt*5);bdPanel.rotation.y=-bdOpen*1.35}
 for(const c of cars){const dir=Math.sign(c.v),front=c.g.position.x+dir*1.45,stopX=XW.stop[dir>0?0:1],dist=(stopX-front)*dir;if(c.sp==null)c.sp=Math.abs(c.v);
  let want=Math.abs(c.v);if(SIG.st!='car'&&dist>-.2&&dist<12&&!(SIG.st=='yellow'&&dist<1.2))want=Math.max(0,Math.min(want,(dist-.1)*1.3));
  c.sp+=(want-c.sp)*Math.min(1,dt*(want<c.sp?3.5:1.2));c.g.position.x+=dir*c.sp*dt;if(c.g.position.x>22)c.g.position.x=-22;if(c.g.position.x<-22)c.g.position.x=22}
 showRings.forEach(r=>r.m.color.setHSL((T*.15+r.o+10)%1,.95,.55));
 KEEPERS.forEach(k=>{if(k.ctl)return;k.t+=dt;anim(k,dt,false,{})});
 sellerP.t+=dt;if(!sellerP.ctl){const g=sellerP.f.g;if(sellerP.path&&sellerP.path.length){const [tx,tz]=sellerP.path[0],dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz),st=1.5*dt;
  if(d<=st){g.position.x=tx;g.position.z=tz;sellerP.path.shift()}else{g.position.x+=dx/d*st;g.position.z+=dz/d*st;turn(g,Math.atan2(dx,dz),dt)}anim(sellerP,dt,true)}
  else{turn(g,Math.PI,dt);anim(sellerP,dt,false,{type:Math.sin(T*.3)>.2})}}}
const holdTime=()=>!s.started||(typeof Arcade!='undefined'&&Arcade.isOpen)||(typeof Menu!='undefined'&&Menu.isOpen)||$('cz').className=='on';
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function turn(g,a,dt){let d=a-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*6)}
function bubbles(){const on=s.view=='shop',w=cv.clientWidth,h=cv.clientHeight,placed=[];
 for(const p of people){let html=p.text;if(p.kind=='cust'&&p.ready){const pc=p.pat!=null?Math.max(0,p.pat/p.patMax):1,urg=p.pat!=null&&p.pat<25;html=`<b>${L(p.cu.name)}</b>${urg?' 😤':''}<br>💬 ${L(K.uses[p.cu.use].n)}<br>${L(['งบ','Budget'])} <em>${baht(p.cu.budget)}</em>${p.pat!=null?`<div class="pbar"><i style="width:${Math.round(pc*100)}%;background:${pc>.5?'#22c55e':pc>.25?'#f59e0b':'#ef4444'}"></i></div><small class="pt">⏳ ${L(['จะออกจากร้านใน','leaves in'])} ${mmss(p.pat)}</small>`:''}`}
  if(!on||!html||(view=='outside'&&p.f.g.position.z>-5)){if(p.bubble)p.bubble.style.display='none';continue}
  if(!p.bubble){p.bubble=document.createElement('div');p.bubble.onclick=()=>{if(p.kind=='cust'&&p.ready)talk(p)};layer().appendChild(p.bubble)}
  const b=p.bubble,cls='bubble'+(p.kind=='cust'?' ask':'')+(p.kind=='cust'&&p.ready&&p.pat!=null&&p.pat<25?' urgent':'');if(b.className!=cls)b.className=cls;if(b._h!==html){b._h=html;b.innerHTML=html}
  v.set(p.f.g.position.x,2.12*p.f.g.scale.y,p.f.g.position.z).project(camera);let x=(v.x+1)/2*w,y=(1-v.y)/2*h;const vis=v.z<1&&x>0&&x<w&&y>0;b.style.display=vis?'block':'none';if(!vis)continue;
  const bw=b.offsetWidth,bh=b.offsetHeight;x=clamp(x,bw/2+4,w-bw/2-4);y=Math.max(y,bh+4);
  for(let n=0;n<6;n++){const hit=placed.find(r=>Math.abs(r.x-x)<(r.w+bw)/2&&y>r.y-r.h-4&&y-bh<r.y+4);if(!hit)break;
   if(hit.y-hit.h-8-bh>0)y=hit.y-hit.h-8;else x=clamp(x<hit.x?hit.x-(hit.w+bw)/2-6:hit.x+(hit.w+bw)/2+6,bw/2+4,w-bw/2-4)}
  placed.push({x,y,w:bw,h:bh});b.style.left=x+'px';b.style.top=y+'px'}}
let shadowTick=0;
/* the shadow pass redraws most of the street: refresh it every 3rd frame */
function draw(){ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=shadowTick++%3==0;ren.render(scene,camera);ren.shadowMap.autoUpdate=true}
function frame(){if(pov&&s.view=='shop'){povCam();draw();return}if(camera.fov!=42){camera.fov=42;camera.updateProjectionMatrix()}for(const k of ['r','th','ph'])cur[k]+=(goal[k]-cur[k])*.1;for(let i=0;i<3;i++)cur.t[i]+=(goal.t[i]-cur.t[i])*.1;
 const rr=cur.r*Math.max(1,1.35/camera.aspect),sp=Math.sin(cur.ph);camera.position.set(cur.t[0]+rr*sp*Math.sin(cur.th),cur.t[1]+rr*Math.cos(cur.ph),cur.t[2]+rr*sp*Math.cos(cur.th));camera.lookAt(cur.t[0],cur.t[1],cur.t[2]);draw()}
/* draw-call saver: static boxes/planes/wires that look identical become one mesh. Set userData.live on any mesh that changes later.
   Runs once, before realism.js adds its toggleable decor. */
function bake(par,same){const by=new Map();par.children.slice().forEach(o=>{const m=o.material;if(!o.isMesh||o.children.length||!o.visible||o.userData.live||Array.isArray(m)||m.transparent||!same&&(m.type!='MeshStandardMaterial'||!/^(Box|Plane|Tube)/.test(o.geometry.type)))return;
 const k=same?m.uuid+o.castShadow:[m.color.getHex(),m.map&&m.map.uuid,m.emissive.getHex(),m.emissiveMap&&m.emissiveMap.uuid,m.emissiveIntensity,m.roughness,m.metalness,m.side,o.castShadow,o.receiveShadow].join();   /* same: only merge meshes sharing one material object */by.has(k)?by.get(k).push(o):by.set(k,[o])});
 by.forEach(list=>{if(list.length<2)return;const a={position:[],normal:[],uv:[]};list.forEach(o=>{o.updateMatrix();const q=o.geometry.toNonIndexed().applyMatrix4(o.matrix);for(const n in a){const v=q.attributes[n].array;for(let i=0;i<v.length;i++)a[n].push(v[i])}q.dispose();par.remove(o)});
  const geo=new THREE.BufferGeometry();for(const n in a)geo.setAttribute(n,new THREE.Float32BufferAttribute(a[n],n=='uv'?2:3));const M=new THREE.Mesh(geo,list[0].material);M.castShadow=list[0].castShadow;M.receiveShadow=list[0].receiveShadow;par.add(M)})}
[scene,upper,...ZONES.map(z=>z.g)].forEach(p=>bake(p));
/* upload every shader and texture once (behind the menu) instead of freezing the first time something comes into view */
function warm(){const off=[],up=upper.visible;upper.visible=true;scene.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;off.push(o)}});ren.render(scene,camera);off.forEach(o=>o.frustumCulled=true);upper.visible=up}
return{warm,anim,goWorkshop,fromWorkshop,respawn,pressCross,get nearBtn(){return !!nearBtn()},get nearPharm(){return !!nearPharm()},heal,hurtFX,figure,randomLook,get nearCab(){const c=nearCab();return c&&c.id},camBtn,enterPOV,exitPOV,togglePOV,get pov(){return pov},newDay,toggleOpen,closeShop,isNight,get hhmm(){return hhmm()},get everyone(){return[...people,sellerP,...KEEPERS]},scene,camera,update,frame,bubbles,queue,arrive,accept,decline,deliver,clear,setView,get view(){return view},people}})();
