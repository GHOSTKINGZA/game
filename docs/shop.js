/* shop.js — หน้าร้าน ถนน และลูกค้าที่เดินเข้ามาจริง (หน่วย 1 = 1 เมตร) */
const Shop=(()=>{
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa8d4f5);scene.fog=new THREE.Fog(0xa8d4f5,45,115);
const camera=new THREE.PerspectiveCamera(42,1.5,.1,240);scene.userData.eye=camera.position;
scene.add(new THREE.HemisphereLight(0xffffff,0x7d7468,.62));const sun=new THREE.DirectionalLight(0xfff4e0,.5);sun.position.set(5,11,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:35});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun);scene.add(sun.target);const SF=new THREE.Vector3();
const mt=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.05},o));
const KEEPMATS=[];   /* shopkeeper materials: given a self-light so they aren't black silhouettes in the lit interiors at night */
/* ---------- กลางวัน / กลางคืน ---------- */
const OPEN=8,CLOSE=20,HOUR=30;/* 1 ชั่วโมงในเกม = 30 วินาทีจริง (ร้านเปิด 12 ชม. = 6 นาที) */
if(s.day==null)s.day=1;if(s.clock==null)s.clock=OPEN;if(s.open==null)s.open=true;if(!s.today)s.today={jobs:0,earned:0,lost:0};
const hemi=scene.children.find(o=>o.isHemisphereLight);
const SKY={day:new THREE.Color(0xa8d4f5),dusk:new THREE.Color(0xf29a6b),night:new THREE.Color(0x263a6b)},skyC=new THREE.Color();
const inLights=[[-2.6,3.4,-1.2],[2.6,3.4,.8],[0,3.4,3.2],[0,3.3,-3.6]].map(([x,y,z])=>{const l=new THREE.PointLight(0xffe2b0,0,16,1.4);l.position.set(x,y,z);scene.add(l);const b=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshBasicMaterial({color:0x666655}));b.position.set(x,y,z);b.visible=false;scene.add(b);return{l,b}});
const lamps=[-6.2,-3.2,3.2,6.2].map(x=>{const hung=Math.abs(x)<4,z=hung?-5.8:-7.54,y=hung?-.8:0;   /* the inner two hang under our awning: a post there would cover the shop sign */
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3.4,8),mt(0x2b2f36));pole.position.set(x,1.7,-8.1);if(!hung)scene.add(pole);
 const pm=mt(0x2b2f36),arm=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.62),pm);arm.position.set(x,3.37,-7.82);if(!hung)scene.add(arm);   /* arm -> cap -> globe, all touching (the globe used to float off the arm) */
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.13,14,6,0,Math.PI*2,0,Math.PI/2),pm);cap.position.set(x,3.3+y,z);scene.add(cap);
 const rod=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.08,6),pm);rod.position.set(x,3.36+y,z);scene.add(rod);
 const b=new THREE.Mesh(new THREE.SphereGeometry(.12,16,10),new THREE.MeshBasicMaterial({color:0x555555}));b.position.set(x,3.2+y,z);scene.add(b);
 const l=new THREE.PointLight(0xffd59a,0,9,1.6);l.userData.deco=1;l.position.set(x,3.1+y,-7.6);scene.add(l);return{b,l}});
const signC=document.createElement('canvas');signC.width=256;signC.height=96;const signT=new THREE.CanvasTexture(signC);let signState=null;
function drawSign(){const c=signC.getContext('2d'),o=s.open;c.clearRect(0,0,256,96);const g=c.createLinearGradient(0,0,0,96);g.addColorStop(0,'#6b4529');g.addColorStop(1,'#4a2e1a');c.fillStyle=g;c.beginPath();c.roundRect?c.roundRect(4,4,248,88,16):c.rect(4,4,248,88);c.fill();c.lineWidth=5;c.strokeStyle='#d9b24c';c.stroke();
 c.fillStyle=o?'#4ade80':'#f87171';c.shadowColor=c.fillStyle;c.shadowBlur=10;c.beginPath();c.arc(30,34,9,0,7);c.fill();c.beginPath();c.arc(226,34,9,0,7);c.fill();c.shadowBlur=0;
 c.fillStyle='#fff1cf';c.font='bold 38px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o?'OPEN':'CLOSED',128,34);c.fillStyle=o?'#bbf7d0':'#fecaca';c.font='bold 22px "Sign Mitr",sans-serif';c.fillText(o?'เปิดแล้ว':'ปิดแล้ว',128,70);signT.needsUpdate=true;signState=o}
[[-5.14,Math.PI],[-4.86,0]].forEach(([z,ry])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.34),new THREE.MeshBasicMaterial({map:signT,transparent:true}));m.position.set(0,2.55,z);m.rotation.y=ry;scene.add(m)});
const MOONC=new THREE.Color(0xa9c4ff),smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function light(){const h=s.clock%24,dayF=smooth(5.5,8,h)*(1-smooth(17.2,19.6,h)),dusk=Math.max(0,1-Math.abs(h-18.3)/1.4)*(h>15?1:0)+Math.max(0,1-Math.abs(h-6.6)/1.1)*.6;
 skyC.copy(SKY.night).lerp(SKY.day,dayF).lerp(SKY.dusk,Math.min(.75,dusk*.8));scene.background.copy(skyC);scene.fog.color.copy(skyC);
 npcGlow(1-dayF);if(window.Look)Look.night=1-dayF;
 if(hemi){hemi.intensity=.62-.12*dayF;   /* a clear moonlit night: blue, but every shape and face can be read */hemi.color.setRGB(.90-.20*(1-dayF),.95-.13*(1-dayF),1)}sun.intensity=(typeof ren!='undefined'&&ren.shadowMap.enabled?.92:.55)*dayF+(typeof ren!='undefined'&&ren.shadowMap.enabled?.34:.16)*(1-dayF);   /* without shadows the sun would also flood the inside */sun.color.setRGB(1,.96-.2*dusk,.88-.35*dusk);if(dayF<.5)sun.color.lerp(MOONC,1-dayF*2);   /* the same lamp is the moon after dark */
 const nightF=nightNow=1-dayF,inside=s.open?.68+.24*Math.min(1,nightF*1.2):.08+.25*nightF;inLights.forEach(o=>{o.l.intensity=inside;o.b.material.color.setHex(inside>.15?0xfff2cc:0x666655)});
 winMat.emissiveIntensity=nightF*.85;houseMats.forEach(m=>m.emissiveIntensity=nightF*.95);{const d=scene.environment?.14:.24,e=d+(.6-d)*nightF;intMats.forEach(m=>m.emissiveIntensity=e)}   /* low by day, or white walls burn out and the corners vanish */;KEEPMATS.forEach(m=>m.emissiveIntensity=.12+nightF*.5);if(typeof Hero!='undefined')Hero.mats.forEach(m=>m.emissiveIntensity=.34+nightF*.29);streetLamps(nightF);lamps.forEach(o=>{const on=nightF>.45;o.l.intensity=on?.8:0;o.l.distance=11;o.b.material.color.setHex(on?0xffe7b0:0x555555)});
 if(signState!==s.open)drawSign();skyUpdate(h,dayF,dusk)}
const hhmm=()=>{const t=s.clock%24,h=Math.floor(t),m=Math.floor((t-h)*60/5)*5;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')};
const isNight=()=>s.clock>=CLOSE;
function closeShop(auto){if(!s.open)return;s.open=false;people.forEach(p=>{if(p.kind=='look'&&p.wait>0)p.wait=.01});   /* window-shoppers put the box back and head out */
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
 c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle='#fff1cf';fitText(c,t,w/2,h/2,w-m*7,h*.56,size)};
const sign=(x,y,z,w,h,ry,draw,cw=1024,ch=160)=>plane(x,y,z,w,h,new THREE.MeshBasicMaterial({map:tex(cw,ch,draw),transparent:true}),ry);
/* largest bold size (<= px) whose real ink fits maxW x maxH; then draw it centred on its ink, so Thai vowels/tone marks above and below never leave the sign */
const fitText=(c,t,cx,cy,maxW,maxH,px,face)=>{let m;c.textBaseline='alphabetic';for(;px>6;px--){c.font=face?face(px):`bold ${px}px ${World.FT}`;m=c.measureText(t);if(m.width<=maxW&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=maxH)break}
 c.textAlign='center';c.textBaseline='alphabetic';c.fillText(t,cx,cy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);c.textBaseline='middle'};
const text=(bg,fg,t,size,sub)=>(c,w,h)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}c.fillStyle=fg;fitText(c,t,w/2,sub?h*.35:h/2,w*.88,h*(sub?.42:.72),size);if(sub)fitText(c,sub,w/2,h*.835,w*.8,h*.15,size)};
const rep=(t,x,y)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t};
const glass=new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.14,roughness:.05,metalness:.3,side:THREE.DoubleSide,depthWrite:false});

/* ---------- นอกร้าน ---------- */
plane(0,-.08,0,160,160,new THREE.MeshLambertMaterial({map:rep(tex(256,256,(c,w,h)=>{c.fillStyle='#6fae4c';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){c.fillStyle=['#5f9c40','#84c05c','#76b452','#548e3a'][i%4];c.fillRect((i*97)%w,(i*53+i*i%31)%h,2,5)}}),40,40)}),0,-Math.PI/2);
const PAVE=mt(0xffffff,{map:rep(tex(256,256,(c,w)=>{c.fillStyle='#8f9096';c.fillRect(0,0,w,w);c.fillStyle='#bcbdc2';for(let i=0;i<2;i++)for(let j=0;j<2;j++)c.fillRect(i*128+3,j*128+3,122,122)}),100,2)});plane(0,0,-6.5,150,3,PAVE,0,-Math.PI/2);
plane(0,-.04,-11.5,150,7,mt(0xffffff,{map:rep(tex(512,256,(c,w,h)=>{c.fillStyle='#3a3c42';c.fillRect(0,0,w,h);for(let i=0;i<2500;i++){c.fillStyle=i%2?'#46484f':'#303237';c.fillRect((i*97)%w,(i*53+i*i%31)%h,2,2)}c.fillStyle='#f4d35e';c.fillRect(60,124,280,9);c.fillStyle='#ddd';c.fillRect(0,6,w,5);c.fillRect(0,245,w,5)}),30,1)}),0,-Math.PI/2);
plane(0,0,-16.55,150,3.1,PAVE,0,-Math.PI/2);   /* up to the shop walls at -18 */
[-8.06,-14.94].forEach(z=>box(0,-.045,z,150,.09,.12,mt(0xc4c7cb,{roughness:.9}),scene,false));   /* kerb stones close the step down to the road */
const facade=(base,win,label,lc)=>tex(256,320,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let i=0;i<4;i++){c.fillStyle=(r*3+i*5)%7<2?'#ffe9a8':win;c.fillRect(18+i*59,18+r*55,42,36)}c.fillStyle=lc;c.fillRect(0,240,w,34);c.fillStyle='#fff';c.font=`bold 24px ${World.FT}`;c.textAlign='center';c.fillText(label,w/2,265);c.fillStyle='#2b3440';c.fillRect(20,280,90,40);c.fillRect(146,280,90,40)});
/* ================= สภาพแวดล้อมรอบร้าน: ตึกแถว ท้องฟ้า เมฆ ต้นไม้ เสาไฟ ป้ายโฆษณา โปรโมชั่น สัตว์ ================= */
const RR=(a,b)=>a+Math.random()*(b-a),PICK=a=>a[(Math.random()*a.length)|0];
const SOB=[[-6.2,-8.1,.1],[6.2,-8.1,.1]],ALLEYS=[],SOI_TUBES=[],soiGlowRef=[],DIST=[],distC=fn=>{const n=scene.children.length,r=fn();DIST.push(...scene.children.slice(n));return r};   /* trees/lamps hidden when far from the camera */
const OCC=[];function occ(fn){const n=scene.children.length,r=fn(),mats=new Set(),meshes=[];scene.children.slice(n).forEach(o=>o.traverse(m=>{if(m.isMesh){meshes.push(m);(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>x&&x.colorWrite&&mats.add(x))}}));const e={meshes,mats:[...mats].map(m=>({m,o:m.opacity,t:!!m.transparent})),f:1,want:1,box:meshes.map(m=>{m.updateWorldMatrix(true,false);const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox.clone().applyMatrix4(m.matrixWorld)})};meshes.forEach(m=>m.userData.occ=e);OCC.push(e);return r}
/* --- ตึกแถว --- */
/* everything that stands out from a wall (frames, balconies, cornices…) is collected as boxes and becomes ONE mesh per building.
   Faces are tinted by direction, so the depth reads even where the sun does not reach. R(x,y,z,w,h,d,colour) in building space: x along the wall, z outwards */
const SWING=[],SWAY={t:{value:0},g:{value:1}};   /* SWAY: the same wind for the signs perf.js has joined (their shader does the swinging) */
function relief(ox,fz,face){const P=[],N=[],C=[],c=new THREE.Color(),F=[[1,0,0,.8],[-1,0,0,.8],[0,1,0,1.12],[0,-1,0,.56],[0,0,1,1],[0,0,-1,.7]];
 const tri=(a,b,q,n,k)=>{[a,b,q].forEach(p=>{P.push(ox+p[0]*face,p[1],fz+p[2]*face);N.push(n[0]*face,n[1],n[2]*face);C.push(c.r*k,c.g*k,c.b*k)})};
 const R=(x,y,z,w,h,d,col,o={})=>{c.set(col);F.forEach(([nx,ny,nz,k])=>{if(nz<0&&!o.back)return;const u=nx?[0,0,1]:[1,0,0],v=ny?[0,0,1]:[0,1,0],e=[w/2,h/2,d/2],p=(a,b)=>[0,1,2].map(i=>[x,y,z][i]+([nx,ny,nz][i]+u[i]*a+v[i]*b)*e[i]+(o.tilt&&i==1?0:0)),q=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)];
   if(o.slope)q.forEach(t=>{t[1]-=(t[2]-(z-d/2))*o.slope});const cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],f=cr[0]*nx+cr[1]*ny+cr[2]*nz>0,n=[nx,ny,nz];if(f){tri(q[0],q[1],q[2],n,k);tri(q[0],q[2],q[3],n,k)}else{tri(q[0],q[2],q[1],n,k);tri(q[0],q[3],q[2],n,k)}})};
 /* a ready-made coloured model (props2.js), melted into the building; facing the street */
 R.geo=(g,x,y,z,s=1,ry=0,tint)=>{const p=g.attributes.position.array,n=g.attributes.normal.array,k=g.attributes.color.array,a=Math.cos(ry)*s,b=Math.sin(ry)*s;for(let i=0;i<p.length;i+=3){P.push(ox+(x+p[i]*a+p[i+2]*b)*face,y+p[i+1]*s,fz+(z-p[i]*b+p[i+2]*a)*face);N.push((n[i]*a+n[i+2]*b)/s*face,n[i+1],(-n[i]*b+n[i+2]*a)/s*face);C.push(k[i],k[i+1],k[i+2])}};
 /* leafy ball */
 R.ball=(x,y,z,r,col)=>{c.set(col);const g=new THREE.IcosahedronGeometry(r,1),a=g.attributes.position;for(let i=0;i<a.count;i+=3){const t=[0,1,2].map(j=>[x+a.getX(i+j),y+a.getY(i+j)*.85,z+a.getZ(i+j)]),n=[0,1,2].map(j=>[a.getX(i+j)/r,a.getY(i+j)/r,a.getZ(i+j)/r]);t.forEach((p,j)=>{const k=.72+.38*(n[j][1]*.5+.5);P.push(ox+p[0]*face,p[1],fz+p[2]*face);N.push(n[j][0]*face,n[j][1],n[j][2]*face);C.push(c.r*k,c.g*k,c.b*k)})}};
 R.done=(par=scene)=>{const g=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([n,a])=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,3)));const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));m.castShadow=m.receiveShadow=true;par.add(m);return m};return R}
const tone2=(h,k)=>'#'+new THREE.Color(h).multiplyScalar(k).getHexString();
/* one window: frame, mullions, sill and, by style, a balcony / louvred shutters / a little canopy / a planter */
function windowKit(R,x,y,w,h,st,o){const fr='#f3f0e8',dk='#2b2f36',t=.07;R(x-w/2-t/2,y,.05,t,h+t*2,.1,fr);R(x+w/2+t/2,y,.05,t,h+t*2,.1,fr);R(x,y+h/2+t/2,.05,w,t,.1,fr);R(x,y-h/2-t/2,.05,w,t,.1,fr);
 R(x,y,.03,.045,h,.06,dk);R(x,y+h*.2,.025,w,.035,.05,dk);R(x,y+h/2+t+.035,.09,w+.3,.07,.18,o.trim);
 if(st==0){const by=y-h/2-.2,D=.62,W=w+.5;R(x,by,D/2,W,.11,D,tone2(o.base,.92));R(x,by-.09,D/2-.04,W-.12,.07,D-.1,tone2(o.trim,.9));[-1,1].forEach(q=>R(x+q*(W/2-.14),by-.2,.14,.08,.18,.26,tone2(o.trim,.8)));
  const top=by+.72,ir=o.iron;R(x,top,D-.03,W,.05,.05,ir);R(x,by+.16,D-.03,W,.03,.03,ir);[-1,1].forEach(q=>{R(x+q*(W/2-.025),top,D/2,.05,.05,D,ir);R(x+q*(W/2-.02),by+.16,D/2,.03,.03,D,ir);R(x+q*(W/2-.025),by+.38,D-.03,.05,.68,.05,ir);for(let k=.12;k<D-.06;k+=.12)R(x+q*(W/2-.02),by+.44,k,.018,.55,.018,ir)});
  const n=Math.round(W/.13);for(let i=1;i<n;i++)R(x-W/2+i*W/n,by+.44,D-.03,.018,.55,.018,ir);if(o.fancy)for(let i=1;i<n;i+=2)R(x-W/2+i*W/n,by+.47,D-.026,.05,.05,.026,ir);
  if(Math.random()<.6)for(let i=0;i<3;i++){const px=x-W/2+.22+i*(W-.44)/2;if(Math.random()<.3)continue;const v=(Math.random()*12)|0;R.geo(Props.smallPot(v),px,by+.06,D-.2);R.geo(Props.tuft(v,Math.random()<.5),px,by+.36,D-.2,.85+Math.random()*.3,v)}
  else if(Math.random()<.5){R(x,top+.02,D+.02,.34,.03,.06,'#eef');R.geo(Props.clothGeo(PICK(['#d96a5b','#5b8fc7','#e6c35c','#f3f1ea']),0,1),x-.14,top+.02,D+.03,.8);R.geo(Props.clothGeo(PICK(['#e39ab4','#7fb58a','#f3f1ea','#a99bd0']),2,1),x+.26,top+.02,D+.03,.9)}}
 else{R(x,y-h/2-.12,.12,w+.3,.08,.24,tone2(o.base,1.02));R(x,y-h/2-.19,.07,w+.18,.07,.14,tone2(o.trim,.9));
  if(st==1)[-1,1].forEach(q=>{const sw=.2,sx=x+q*(w/2+t+sw/2+.01);R(sx,y,.035,sw,h+.06,.05,o.trim);for(let k=-h/2+.08;k<h/2;k+=.11)R(sx,y+k,.068,sw-.05,.045,.03,tone2(o.trim,1.25),{slope:.6})});
  if(st==2){R(x,y+h/2+.26,.3,w+.34,.05,.6,o.shopCol,{slope:.5});[-1,1].forEach(q=>R(x+q*(w/2+.12),y+h/2+.02,.2,.03,.03,.4,'#6b7280'))}
  if(st==3){R(x,y-h/2-.0,.2,w+.1,.2,.24,PICK(['#8a4b2a','#5b6b7a','#b5643c']));for(let i=0;i<4;i++)R.geo(Props.tuft(i,1),x-w/2+.2+i*(w-.4)/3,y-h/2+.17,.21,.72,i*2)}}}
/* the whole upper front of a shop-house */
function frontKit(x,fz,w,h,GH,floors,face,o,wins,H){const R=relief(x,fz,face),sx=w/256,sy=h/H,st=o.win>3?[1,2,3][(Math.random()*3)|0]:[0,0,1,2,3][(Math.random()*5)|0];o.iron=PICK(['#23272f','#2f3b45','#f3f0e8','#3b2f2a']);o.fancy=Math.random()<.5;
 const low=Math.max(...wins.map(q=>q[1]));wins.forEach(([px,py,ww,hh])=>(!o.noInt||py<low)&&windowKit(R,(px+ww/2)/256*w-w/2,h-(py+hh/2)*sy,ww*sx,hh*sy,st,o));
 wins.forEach(([px,py,ww,hh],i)=>{if(o.noInt&&py>=low||Math.random()>.26)return;const X=(px+ww/2)/256*w-w/2,Y=h-(py+hh)*sy;if(st==0)R.geo(Props.acGeo(i,1),X+(i%2?.52:-.52),Y+.22,0,.92);else if(Y-.62>GH+.75)R.geo(Props.acGeo(i,1),X+(i%2?.28:-.28),Y-.60,.03,.92)});
 const y0=GH+.52;[-1,1].forEach(q=>{R(q*(w/2-.13),(y0+h)/2,.07,.24,h-y0,.14,tone2(o.base,1.03));R(q*(w/2-.17),y0+.12,.1,.32,.24,.2,o.trim);R(q*(w/2-.17),h-.3,.1,.32,.16,.2,o.trim);R(q*(w/2-.13),(y0+h)/2,.145,.1,h-y0-1,.02,tone2(o.base,.9))});
 for(let f=2;f<=floors-0;f++){const y=h-(24+(f-2)*96+91)*sy;if(y<GH+.6)continue;R(0,y,.08,w-.5,.12,.16,o.trim);R(0,y-.09,.05,w-.5,.07,.1,tone2(o.trim,1.2))}
 /* roof line: stepped cornice with a row of small blocks */
 R(0,h+.02,.12,w-.02,.1,.24,o.trim);R(0,h-.09,.08,w-.03,.12,.16,tone2(o.base,1.04));for(let i=-w/2+.35;i<w/2-.3;i+=.34)R(i,h-.2,.08,.13,.12,.15,tone2(o.trim,1.15));R(0,h+.43,.02,w-.02,.09,.3,tone2(o.trim,1.1));
 [-1,1].forEach(q=>{R(q*(w/2-.17),h+.4,.02,.3,.7,.3,tone2(o.base,1.02),{back:1});R(q*(w/2-.21),h+.79,.02,.38,.08,.38,o.trim,{back:1});R.ball(q*(w/2-.21),h+.93,.02,.13,o.trim)});
 if(Math.random()<.6){R(0,h+.72,.0,w*.36,.62,.14,tone2(o.base,1.02),{back:1});R(0,h+1.06,.02,w*.4,.08,.22,o.trim,{back:1});R(0,h+.72,.075,w*.28,.36,.03,tone2(o.trim,1.15))}
 return R.done()}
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
  const gy=24+(o.floors-1)*96;gy0=gy;c.fillStyle=o.shopCol;c.fillRect(0,gy,w,24);
  if(o.arcade)c.clearRect(0,gy,w,h-gy);   /* its whole front is built, see Props.arcade */
  else if(o.open){const dp=Math.round(W*.56/o.w);c.clearRect(10,gy+26,w-20,h-gy-26);c.fillStyle='rgba(170,205,230,.14)';c.fillRect(10,gy+26,w-20,h-gy-26);c.clearRect(w/2-dp,gy+26,dp*2,h-gy-26);
   c.fillStyle='#2b2f36';c.fillRect(8,gy+24,w-16,5);c.fillRect(8,gy+24,5,h-gy-24);c.fillRect(w-13,gy+24,5,h-gy-24);c.fillRect(w/2-dp-4,gy+24,4,h-gy-24);c.fillRect(w/2+dp,gy+24,4,h-gy-24);
   c.fillRect(12,h-8,w/2-dp-14,8);c.fillRect(w/2+dp+2,h-8,w/2-dp-14,8);c.fillStyle='rgba(255,255,255,.18)';for(const xx of [30,w-60])c.fillRect(xx,gy+34,10,h-gy-48)}
  else if(o.shutter){c.fillStyle='#a3a9b1';c.fillRect(10,gy+26,w-20,h-gy-26);c.fillStyle='#7d838c';for(let y=gy+28;y<h;y+=5)c.fillRect(10,y,w-20,2)}
  else{c.fillStyle='#1f2a36';c.fillRect(10,gy+26,w-20,h-gy-26);const g=c.createLinearGradient(0,gy+30,0,h);g.addColorStop(0,'rgba(255,236,190,.75)');g.addColorStop(1,'rgba(255,210,150,.35)');c.fillStyle=g;c.fillRect(16,gy+32,w-32,h-gy-40);c.fillStyle='#2b2f36';c.fillRect(w/2-2,gy+26,4,h-gy-26);
   c.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<5;k++)c.fillRect(24+k*44,h-34,30,22)}});
 const emi=tex(W,H,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);wins.forEach(([x,y,ww,hh])=>{if(Math.random()<.55){c.fillStyle=PICK(['#ffc56b','#ffd79a','#cfe6ff','#ffe2b8','#ffb86b']);c.fillRect(x,y,ww,hh);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x,y,ww,hh*(.15+Math.random()*.4));c.fillStyle='rgba(0,0,0,.6)';c.fillRect(x+ww/2-1.5,y,3,hh)}});
  c.fillStyle=o.shopCol;c.fillRect(0,gy0,w,24);
  if(!o.open&&!o.shutter){c.fillStyle='#d8a060';c.fillRect(16,gy0+32,w-32,h-gy0-40)}});
 return{map,emi,wins,H}}
/* ---------- ข้างในตึก: พื้น ผนัง เพดาน ไฟ และเฟอร์นิเจอร์ตามประเภทร้าน ---------- */
const houseMats=[],intMats=[],ZONES=[],KEEPERS=[];
const imt=(c,o={})=>{const m=mt(c,Object.assign({emissive:c,emissiveIntensity:.22},o));m.defines={STANDARD:'',INDOOR:''};intMats.push(m);return m};
/* ---------- สินค้าบนชั้นวางร้านข้างทาง: 1 texture atlas ต่อหมวด (8 ช่อง) → bake รวมเป็น draw call เดียว · ยี่ห้อแต่งขึ้นเองทั้งหมด ---------- */
const PRODS={
 mart:[['#d6202b','#fff','ซ่า!','COLA','can'],['#16a34a','#fff','เขียวใส','SODA','can'],['#f59e0b','#7c2d12','กรอบเพลิน','มันฝรั่ง','bag'],['#facc15','#b91c1c','หมี่ทอง','ต้มยำกุ้ง','cup'],['#e0f2fe','#1d4ed8','น้ำใส','DRINKING','bottle'],['#ffffff','#2563eb','นมวัวยิ้ม','UHT','box'],['#7c3aed','#fde68a','ช็อกโก้','COOKIES','box'],['#0ea5e9','#fff','ฟันขาว','ยาสีฟัน','box']],
 pharm:[['#dc2626','#ffffff','พาราเซต','500 mg','pill'],['#f59e0b','#4a2300','วิตามินซี','1000 mg','bottle'],['#0f9d6a','#ffffff','ยาแก้ไอ','น้ำเชื่อม','bottle'],['#2f86c8','#ffffff','หน้ากาก','อนามัย 50','box'],['#e8799a','#ffffff','พลาสเตอร์','ปิดแผล','box'],['#7c4fc4','#ffffff','ยาดม','สมุนไพร','pill'],['#8ccf7e','#123d18','เกลือแร่','ORS','box'],['#f2d267','#4a3400','แคลเซียม','PLUS','bottle']],
 book:[['#7f1d1d','#fde68a','ประกอบคอม','','book'],['#1e3a8a','#fff','รู้ทัน CPU','','book'],['#be185d','#fff','นิยายรัก','','book'],['#facc15','#111','การ์ตูนฮา','','book'],['#065f46','#fff','พจนานุกรม','','book'],['#111827','#22d3ee','เขียนโค้ด','','book'],['#92400e','#fff','ประวัติศาสตร์','','book'],['#f97316','#fff','ทำอาหาร','','book']],
 it:[['#111827','#22d3ee','เมาส์เกมมิ่ง','6400 DPI','box'],['#1f2937','#f472b6','คีย์บอร์ด','MECHANICAL','box'],['#0f172a','#a3e635','หูฟัง','7.1 SURROUND','box'],['#e5e7eb','#111827','สาย HDMI','2 m','bag'],['#1e3a8a','#fff','SSD','1 TB NVMe','box'],['#7c3aed','#fff','พัดลม RGB','120 mm','box'],['#f8fafc','#2563eb','เว็บแคม','FULL HD','box'],['#334155','#facc15','แฟลชไดรฟ์','64 GB','bag']],
 phone:[['#111827','#e5e7eb','สมาร์ทโฟน','X-Phone','box'],['#f472b6','#fff','เคสใส','กันกระแทก','case'],['#ffffff','#111827','ที่ชาร์จ','33 W','box'],['#0ea5e9','#fff','ฟิล์มกระจก','9H','case'],['#22c55e','#fff','พาวเวอร์แบงก์','10000 mAh','box'],['#f59e0b','#111','สายชาร์จ','TYPE-C','bag'],['#6366f1','#fff','หูฟังไร้สาย','BUDS','box'],['#e11d48','#fff','ขาตั้งมือถือ','STAND','box']],
 bake:[['#fde68a','#7c2d12','ขนมปัง','โฮลวีท','bag'],['#fff7ed','#9a3412','ครัวซองต์','เนยสด','bag'],['#78350f','#fde68a','เมล็ดกาแฟ','คั่วเข้ม','bag'],['#fce7f3','#be185d','เค้ก','สตรอว์เบอร์รี','box'],['#ecfccb','#3f6212','ชาเขียว','มัทฉะ','cup'],['#fef3c7','#92400e','คุกกี้','เนย','box'],['#ffffff','#7c2d12','นมสด','FRESH','bottle'],['#451a03','#fcd34d','ช็อกโกแลต','DARK 70%','box']],
 copy:[['#ffffff','#1d4ed8','กระดาษ A4','80 แกรม','box'],['#f1f5f9','#0f172a','หมึกพิมพ์','สีดำ','box'],['#fde047','#713f12','แฟ้ม','A4','case'],['#ffffff','#dc2626','ปากกา','12 ด้าม','box'],['#d6b98c','#451a03','ซองเอกสาร','A4','case'],['#ffffff','#16a34a','สมุด','80 แผ่น','box'],['#fb7185','#fff','สติกเกอร์','A4','case'],['#e2e8f0','#334155','ลวดเย็บ','NO.10','box']],
 game:[['#111827','#f43f5e','ตำนานดาบ','RPG','game'],['#1e1b4b','#a5b4fc','ยานอวกาศ','SHOOTER','game'],['#14532d','#bbf7d0','ฟาร์มสุข','SIM','game'],['#7c2d12','#fed7aa','ซิ่งสุดทาง','RACING','game'],['#0c4a6e','#bae6fd','ฟุตบอล','SPORT','game'],['#4a044e','#f5d0fe','ปริศนา','PUZZLE','game'],['#ffffff','#111827','จอยเกม','WIRELESS','box'],['#facc15','#111','บัตรเติมเกม','500 บาท','case']],
 ice:[['#fce7f3','#be185d','สตรอว์เบอร์รี','ICE CREAM','cup'],['#fef9c3','#a16207','วานิลลา','ICE CREAM','cup'],['#422006','#fde68a','ช็อกโกแลต','ICE CREAM','cup'],['#dcfce7','#15803d','มินต์ช็อก','ICE CREAM','cup'],['#e0f2fe','#0369a1','โซดา','POP','bottle'],['#ffedd5','#c2410c','มะม่วง','SORBET','cup'],['#f3e8ff','#7e22ce','บลูเบอร์รี','ICE CREAM','cup'],['#ffffff','#e11d48','โคน','x6','box']],
 flower:[['#fdf2f8','#db2777','กุหลาบ','','flower'],['#fefce8','#ca8a04','ทานตะวัน','','flower'],['#f0fdf4','#16a34a','กระบองเพชร','','plant'],['#eff6ff','#2563eb','ไฮเดรนเยีย','','flower'],['#fff7ed','#ea580c','ดาวเรือง','','flower'],['#faf5ff','#9333ea','กล้วยไม้','','flower'],['#ecfdf5','#059669','มอนสเตอร่า','','plant'],['#fefce8','#65a30d','ดินปลูก','5 kg','bag']]};
const prodKind=T=>/มินิมาร์ท/.test(T)?'mart':/ยา|คลินิก/.test(T)?'pharm':/หนังสือ/.test(T)?'book':/ไอที/.test(T)?'it':/มือถือ/.test(T)?'phone':/ถ่าย/.test(T)?'copy':/เกม/.test(T)?'game':/ไอศกรีม/.test(T)?'ice':/ดอกไม้/.test(T)?'flower':/กาแฟ|เบเกอรี่/.test(T)?'bake':'mart';
/* smaller pictures on phones and low-memory machines */
const PMAT={},PSC=/Android|iPhone|iPad/i.test(navigator.userAgent)||(navigator.deviceMemory||8)<=4?.6:1;
function prodMat(k){if(PMAT[k])return PMAT[k];const t=new THREE.CanvasTexture(ProdArt.canvas(k,PRODS[k],PSC));t.anisotropy=8;return PMAT[k]=imt(0xd2d4d8,{map:t,emissiveMap:t,roughness:.5})}
function pshade(h,d){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,v+d));return '#'+((f(n>>16)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).padStart(6,'0')}
/* one product for use outside the shops */
const product=(k,cell,w,h,d,axis)=>new THREE.Mesh(ProdArt.geo(w,h,d,cell,PRODS[k][cell][4],axis),prodMat(k));
const CLOCK=tex(64,64,(c)=>{c.fillStyle='#fff';c.beginPath();c.arc(32,32,30,0,7);c.fill();c.strokeStyle='#111';c.lineWidth=3;c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(32,32);c.lineTo(32,12);c.moveTo(32,32);c.lineTo(46,36);c.stroke()}),
 STRIP=tex(512,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#dc2626');g.addColorStop(1,'#f59e0b');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`bold 34px ${World.FT}`;c.textBaseline='middle';fitText(c,'★ ลดราคา · SALE · สินค้าใหม่ · NEW ★',w/2,h/2,w-24,h*.8,34)}),STRIPM=new THREE.MeshBasicMaterial({map:STRIP});
/* แสงในร้านแบบ "อบ" ลงพื้น/ผนัง: วงแสงใต้โคม · เงาใต้เคาน์เตอร์ ชั้น โต๊ะ · มุมห้องมืดลง · ผนังสว่างด้านบนมืดด้านล่าง
   สีไฟตามประเภทร้าน (ร้านอาหาร/ทอง/หนังสือ = ส้มอุ่น · ร้านยา ธนาคาร ไอที = ขาวนวล) · ไม่มีไฟจริงเพิ่ม จึงไม่เพิ่มภาระการวาด */
function bakeLight(zone,floor,wm,w,ID,GH,x,fz,sgn,floorC,wallC,T){const warm=/กาแฟ|เบเกอรี่|ก๋วยเตี๋ยว|ทอง|หนังสือ|เสื้อผ้า|ดอกไม้|ไอศกรีม/.test(T),lc=warm?'255,214,150':'225,240,255';
 const hex=c=>'#'+c.toString(16).padStart(6,'0'),PX=48,FW=Math.round((w-.1)*PX),FH=Math.round(ID*PX);
 const ft=tex(FW,FH,(c)=>{c.fillStyle=hex(floorC);c.fillRect(0,0,FW,FH);
  for(let i=0;i<FW;i+=PX*.6){c.fillStyle='rgba(0,0,0,.05)';c.fillRect(i,0,1,FH)}   /* tile / plank seams */
  [-w/4,w/4].forEach(lx=>[ID*.35,ID*.75].forEach(lz=>{const px=(lx+w/2)*PX,pz=lz*PX,g=c.createRadialGradient(px,pz,0,px,pz,PX*1.5);g.addColorStop(0,`rgba(${lc},.45)`);g.addColorStop(1,`rgba(${lc},0)`);c.fillStyle=g;c.fillRect(0,0,FW,FH)}));
  c.filter='blur(5px)';c.fillStyle='rgba(0,0,0,.42)';zone.obst.forEach(([ox,oz,hx,hz])=>{const lx=(ox-x)/sgn,lz=(oz-fz)/sgn;c.fillRect((lx-hx-.06+w/2)*PX,(lz-hz-.06)*PX,(hx*2+.12)*PX,(hz*2+.12)*PX)});c.filter='none';
  [[0,0,FW,PX*.35,0,1],[0,FH,FW,FH-PX*.35,0,-1]].forEach(([x0,y0,x1,y1])=>{const g=c.createLinearGradient(x0,y0,x0,y1);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,Math.min(y0,y1),FW,PX*.35)});
  [[0,PX*.35],[FW,FW-PX*.35]].forEach(([a,b])=>{const g=c.createLinearGradient(a,0,b,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(Math.min(a,b),0,PX*.35,FH)})});
 const fm=imt(0xffffff,{map:ft,emissiveMap:ft,roughness:.7});floor.material=fm;
 const wt=tex(64,128,(c,W,H)=>{c.fillStyle=hex(wallC);c.fillRect(0,0,W,H);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${lc},.32)`);g.addColorStop(.55,'rgba(0,0,0,0)');g.addColorStop(.93,'rgba(0,0,0,.14)');g.addColorStop(1,'rgba(0,0,0,.32)');c.fillStyle=g;c.fillRect(0,0,W,H);[[0,9],[W,W-9]].forEach(([a,b])=>{const q=c.createLinearGradient(a,0,b,0);q.addColorStop(0,'rgba(0,0,0,.24)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(Math.min(a,b),0,9,H)});c.fillStyle='rgba(0,0,0,.09)';c.fillRect(0,0,W,H)});
 wm.color.set(0xffffff);wm.emissive.set(0xffffff);wm.map=wt;wm.emissiveMap=wt;wm.needsUpdate=true}
let CEILM=null;const CEIL=tex(256,192,(c,W,H)=>{c.fillStyle='#e9e5dc';c.fillRect(0,0,W,H);c.strokeStyle='rgba(90,84,74,.35)';c.lineWidth=1.5;for(let i=1;i<10;i++){c.beginPath();c.moveTo(i*W/10,0);c.lineTo(i*W/10,H);c.stroke()}for(let j=1;j<7;j++){c.beginPath();c.moveTo(0,j*H/7);c.lineTo(W,j*H/7);c.stroke()}
 [.25,.75].forEach(x=>[.35,.75].forEach(y=>[y,1-y].forEach(q=>{const g=c.createRadialGradient(x*W,q*H,4,x*W,q*H,46);g.addColorStop(0,'rgba(255,250,235,.55)');g.addColorStop(1,'rgba(255,250,235,0)');c.fillStyle=g;c.fillRect(0,0,W,H)})));
 [[0,0,0,22],[0,H,0,H-22],[0,0,22,0],[W,0,W-22,0]].forEach(([a,b,d,e])=>{const g=c.createLinearGradient(a,b,d,e);g.addColorStop(0,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H)})});
let OPENTEX=null;const SHOPAD={'ร้านกาแฟ':['☕','กาแฟสด 45.-'],'ร้านยา':['✚','มีเภสัชกรประจำร้าน'],'มินิมาร์ท':['🧃','ลด 20% วันนี้'],'ก๋วยเตี๋ยว':['🍜','ชามละ 50 บาท'],'ซ่อมมือถือ':['📱','ซ่อมเสร็จใน 1 ชม.'],'ร้านหนังสือ':['📚','หนังสือใหม่มาแล้ว'],'ธนาคาร':['🏦','เงินฝาก 2.5%'],'ร้านเบเกอรี่':['🥐','อบสดทุกเช้า'],'ร้านถ่ายเอกสาร':['🖨','แผ่นละ 50 สต.'],'ร้านทอง':['💍','ทองแท้ 96.5%'],'คลินิก':['🩺','เปิด 8:00-20:00'],'ร้านเสื้อผ้า':['👕','SALE 50%'],'ร้านอุปกรณ์ไอที':['🖱','เมาส์ เริ่ม 190.-'],'ร้านไอศกรีม':['🍦','2 ลูก 39.-'],'ร้านดอกไม้':['💐','ช่อละ 199.-'],'ร้านเกม':['🎮','เกมใหม่ล่าสุด']};
const AWT={};function awTex(col,val){const k=col+val;return AWT[k]||(AWT[k]=tex(256,val?64:128,(c,W,H)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#fbf7ee':col;c.fillRect(i*W/8,0,W/8,val?H*.55:H)}
 if(val)for(let i=0;i<8;i++){c.fillStyle=i%2?'#fbf7ee':col;c.beginPath();c.arc(i*W/8+W/16,H*.55,W/16,0,Math.PI);c.fill()}}))}
const cabs=[];let ARC=null,nightNow=0;
function arcadeRoom(x,fz,w,ID,GH){const R=Props.arcade({tex,FT:World.FT,w,ID,GH}),zone={g:R.g,x,w,fz,face:-1,id:ID,gh:GH,door:R.door,obst:R.obst.map(([a,b,c,d])=>[x+a,fz+b,c,d]),type:'ร้านตู้เกม',keeper:R.keeper};
 R.g.position.set(x,0,fz);scene.add(R.g);R.cabs.forEach(c=>{c.fx+=x;c.fz+=fz;cabs.push(c)});ZONES.push(zone);ARC=Object.assign(R,{zone})}
function interior(x,fz,w,ID,GH,face,type,shopCol){const g=new THREE.Group(),sgn=face<0?1:-1,zone={g,x,w,fz,face,id:ID,gh:GH,door:.55,obst:[],type};ZONES.push(zone);
 g.position.set(x,0,fz);g.rotation.y=face<0?0:Math.PI;scene.add(g);
 const B=(lx,ly,lz,bw,bh,bd,m,ob)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),typeof m=='number'?imt(m):m);me.position.set(lx,ly,lz);me.receiveShadow=true;g.add(me);if(ob)zone.obst.push([x+sgn*lx,fz+sgn*lz,bw/2,bd/2]);return me};
 const P=(lx,ly,lz,pw,ph,m,ry=0,rx=0)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),m);me.position.set(lx,ly,lz);me.rotation.set(rx,ry,0,'YXZ');g.add(me);return me};
 const PK=prodKind(type||'');let prN=(Math.random()*16)|0;   /* goods stand in pairs, like a stocked shelf */
 const PR=(lx,ly,lz,bw,bh,bd,axis)=>{const cell=(prN++>>1)%8,me=new THREE.Mesh(ProdArt.geo(bw,bh,bd,cell,PRODS[PK][cell][4],axis),prodMat(PK));me.userData.pr=1;me.position.set(lx,ly,lz);me.receiveShadow=true;g.add(me);return me};
 const T=type||'',hw=w/2-.08,floorC={'ร้านกาแฟ':0x8a5a3b,'ร้านเบเกอรี่':0xc99a6b,'ร้านทอง':0x7a1515,'ธนาคาร':0x9aa4b1,'คลินิก':0xdfe7ea,'ร้านยา':0xe6ece9}[T]||0xb9a58c;
 const wallC={'ร้านกาแฟ':0xe8d8c0,'ร้านทอง':0xb3121f,'ร้านยา':0xeaf5ef,'คลินิก':0xf2f7f9,'มินิมาร์ท':0xf5f5f0,'ร้านเสื้อผ้า':0xf5e9f0,'ก๋วยเตี๋ยว':0xf2dfb5}[T]||0xeee6d8;
 const floor=P(0,.012,ID/2,w-.1,ID,imt(floorC,{roughness:.7}),0,-Math.PI/2);P(0,GH-.04,ID/2,w-.1,ID,CEILM||(CEILM=imt(0xffffff,{map:CEIL,emissiveMap:CEIL,roughness:.9})),0,Math.PI/2);
 const wm=imt(wallC);P(-hw,GH/2,ID/2,ID,GH,wm,Math.PI/2);P(hw,GH/2,ID/2,ID,GH,wm,-Math.PI/2);P(0,GH/2,ID-.03,w,GH,wm,Math.PI);
 const lampM=new THREE.MeshBasicMaterial({color:0xfff3d6});[-w/4,w/4].forEach(lx=>{B(lx,GH-.08,ID*.35,1,.05,.22,lampM);B(lx,GH-.08,ID*.75,1,.05,.22,lampM)});
 const wood=0x8b5a2b,dark=0x2b2f36,steel=0xb8bec7,col=()=>PICK([0xef4444,0x3b82f6,0x22c55e,0xf59e0b,0xa855f7,0x14b8a6,0xf472b6,0xffffff]);
 const shade=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex(),counter=(lx,lz,cw,c1=wood,top=0xd9c7a8)=>{const n=Math.max(1,Math.round(cw/.62)),pw=cw/n;B(lx,.55,lz,cw,.9,.56,c1,1);B(lx,.05,lz,cw-.08,.1,.44,dark);for(let i=0;i<n;i++)B(lx-cw/2+pw*(i+.5),.50,lz-.285,pw-.09,.62,.035,shade(c1,.84));
  B(lx,.915,lz-.285,cw,.055,.03,new THREE.Color(shopCol||'#888').getHex());B(lx,.992,lz,cw+.04,.016,.62,shade(top,.6));B(lx,1.03,lz,cw+.1,.06,.72,top)};   /* toe space, panels, a band in the shop's colour, a top that overhangs */
 const shelfWall=(lx,lz,len,along,rows=4,hgt=2,back)=>{const sw=along=='z'?.45:len,sd=along=='z'?len:.45;zone.obst.push([x+sgn*lx,fz+sgn*lz,sw/2,sd/2]);
  /* a real shelf: back, two sides, plinth, boards with a coloured price strip */
  const zz=along=='z',bk=back||(zz?(lx<0?-1:1):(lz>ID/2?1:-1)),wd=/book|bake|flower/.test(PK),fr=wd?0xa9743f:0xb4bcc9,bd=wd?0xc89255:0xc9d0db,strip=new THREE.Color(shopCol||'#888').getHex(),
   S=(o,y,q,l,h,d,m)=>zz?B(lx+q*bk,y,lz+o,d,h,l,m):B(lx+o,y,lz+q*bk,l,h,d,m);   /* o along the shelf, q towards the wall */
  S(0,hgt/2,.205,len,hgt,.04,wd?0x7d5228:0x8f9aac);[-1,1].forEach(e=>S(e*(len/2-.015),hgt/2,0,.03,hgt,.45,fr));S(0,.135,.01,len-.06,.27,.41,fr);S(0,hgt+.015,0,len,.03,.47,fr);
  for(let r=0;r<rows;r++){const y=.3+r*(hgt-.3)/rows;S(0,y-.0125,0,len-.06,.025,.44,bd);S(0,y-.018,-.226,len-.06,.045,.012,strip)}
  for(let r=0;r<rows;r++){const y=.3+r*(hgt-.3)/rows;for(let i=0;i<len/.32-1;i++){const o=-len/2+.25+i*.32,bh=.27+Math.random()*.04;along=='z'?PR(lx-bk*.04,y+bh/2,lz+o,.28,bh,.25,'x'):PR(lx+o,y+bh/2,lz+(lz>ID/2?-.04:.04),.25,bh,.28)}}};
 const table=(lx,lz,round=1,n=2)=>{const top=round?new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.05,18),imt(0xf5f0e6)):null;if(top){top.position.set(lx,.75,lz);g.add(top)}else B(lx,.75,lz,.9,.05,.6,0xf5f0e6);B(lx,.37,lz,.07,.74,.07,dark);B(lx,.03,lz,.42,.03,.42,dark);zone.obst.push([x+sgn*lx,fz+sgn*lz,.45,.45]);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,cx=lx+Math.cos(a)*.62,cz=lz+Math.sin(a)*.62;const S=(o,r,y,w1,h1,d1,m)=>{B(cx-Math.sin(a)*o+Math.cos(a)*r,y,cz+Math.cos(a)*o+Math.sin(a)*r,w1,h1,d1,m).rotation.y=Math.PI/2-a};   /* o: sideways, r: away from the table */
   S(0,0,.45,.38,.045,.38,PICK([0xc0392b,0x2c3e50,0x16a085,0xd35400]));[-1,1].forEach(e=>{S(e*.16,-.16,.215,.03,.43,.03,dark);S(e*.16,.17,.44,.03,.88,.03,dark)});S(0,.175,.76,.34,.2,.025,dark)}};
 const bench=(lx,lz,l)=>{B(lx,.395,lz,l,.05,.07,steel);[-1,1].forEach(e=>{B(lx+e*(l/2-.3),.2,lz,.05,.36,.05,steel);B(lx+e*(l/2-.3),.02,lz,.06,.04,.46,steel)})};   /* what a row of seats stands on */
 const board=(lz,txt,bg,fg)=>{const m=new THREE.MeshBasicMaterial({map:tex(256,96,(c,w2,h2)=>{c.fillStyle=bg;c.fillRect(0,0,w2,h2);c.fillStyle=fg;fitText(c,txt,w2/2,h2/2,w2*.9,h2*.6,36)})});P(0,GH-.55,lz,1.8,.62,m,Math.PI)};
 let keeper=[0,ID-.36];   /* behind the counter (counters sit around ID-1), not inside it */
 if(/กาแฟ|เบเกอรี่/.test(T)){counter(.6,ID-.9,2.6);B(1.4,1.25,ID-.9,.5,.4,.4,0x9aa0a8);B(-.2,1.2,ID-.9,.9,.3,.5,new THREE.MeshStandardMaterial({color:0xffe0b0,transparent:true,opacity:.5,emissive:0xffc070,emissiveIntensity:.4}));
  for(let i=0;i<5;i++){const y=1.06,q=[0xc68642,0xe0a050,0x8b4513,0xf28bb5,0xd9973f][i];B(-.6+i*.25,y+.01,ID-.9,.19,.015,.19,0xffffff);const bun=new THREE.Mesh(new THREE.SphereGeometry(.08,10,6,0,Math.PI*2,0,Math.PI/2),imt(q));bun.position.set(-.6+i*.25,y+.02,ID-.9);g.add(bun)}   /* buns on plates */keeper=[.6,ID-.3];board(ID-.06,T.includes('กาแฟ')?'☕ MENU':'🥐 BAKERY','#3b2a20','#ffe8c2');table(-1.7,1.2,1,3);table(1.6,1.1,1,2);B(-hw+.25,1.2,ID-1.2,.4,.08,1.6,wood);for(let i=0;i<5;i++)PR(-hw+.25,1.39,ID-1.85+i*.32,.22,.3,.24,'x')}
 else if(/ยา|คลินิก/.test(T)){if(T.includes('ยา')){shelfWall(-hw+.25,ID/2+.22,ID-1.04,'z',5);shelfWall(hw-.25,ID/2+.22,ID-1.04,'z',5);counter(0,ID-1.0,2.4,0xffffff,0x9ee6c0)}else{counter(1.3,ID-1.0,1.8,0xffffff,0x7dd3fc);for(let i=0;i<4;i++){B(-2.1+i*.55,.45,1.0,.45,.06,.45,0x38bdf8);B(-2.1+i*.55,.7,1.2,.45,.5,.06,0x38bdf8)}bench(-1.28,1.04,2.1);zone.obst.push([x+sgn*-1.3,fz+sgn*1.1,1.2,.35]);keeper=[1.3,ID-.36]}
  const cr=new THREE.MeshBasicMaterial({color:0x16a34a});P(0,GH-.6,ID-.06,.5,.16,cr,Math.PI);P(0,GH-.6,ID-.06,.16,.5,cr,Math.PI)}
 else if(/มินิมาร์ท/.test(T)){shelfWall(-.48,1.9,1.45,'z',4,1.6,1);shelfWall(-.03,1.9,1.45,'z',4,1.6,-1);[-1,1].forEach(e=>{B(-.255,.83,1.9+e*.738,.95,1.66,.025,0xe8edf2);B(-.255,1.5,1.9+e*.742,.95,.2,.03,new THREE.Color(shopCol||'#888').getHex())});const fw=w-1.2,fc=0xe5e7eb;zone.obst.push([x,fz+sgn*(ID-.35),fw/2,.27]);   /* drinks fridge: a hollow cabinet, open to the front, goods on its boards */
  B(0,1,ID-.12,fw,2,.04,0x9fb4c8);[-1,1].forEach(e=>B(e*(fw/2-.03),1,ID-.35,.06,2,.5,fc));B(0,.13,ID-.35,fw,.26,.5,0x475569);B(0,1.92,ID-.35,fw,.16,.5,new THREE.Color(shopCol||'#888').getHex());B(0,1.835,ID-.44,fw-.2,.02,.1,lampM);
  for(let r=0;r<4;r++)B(0,.27+r*.42,ID-.35,fw-.12,.02,.42,0xdbe3ec);for(let i=0;i<5;i++){[-1,1].forEach(e=>B(-1.9+i*.95+e*.45,1.05,ID-.605,.04,1.58,.03,0x7b8794));B(-1.9+i*.95+.38,1.05,ID-.635,.02,.42,.03,0x334155);for(let r=0;r<4;r++)for(let k=-1;k<=1;k++)PR(-1.9+i*.95+k*.24,.42+r*.42,ID-.38,.2,.28,.14)}
  B(0,1.05,ID-.60,fw-.12,1.58,.012,new THREE.MeshStandardMaterial({color:0xdbeafe,transparent:true,opacity:.13,roughness:.08,metalness:.2,depthWrite:false}));
  counter(hw-.9,1.0,1.2,0x1f2937,0x60a5fa);keeper=[hw-.9,1.6]}
 else if(/ก๋วยเตี๋ยว/.test(T)){B(-1.6,.55,.9,1.4,1.1,.7,steel,1);B(-1.6,1.35,.9,1.4,.5,.7,new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.35}));B(-2.0,1.2,.9,.35,.3,.35,0xd1d5db);B(-1.2,1.2,.9,.35,.3,.35,0xd1d5db);
  [1.15,2.25,3.35].forEach(z=>table(1.85,z,0,2));table(-1.5,ID-1.0,0,2);   /* along the walls: with four chairs each nobody could get past the door */board(ID-.06,'🍜 ก๋วยเตี๋ยว 50.-','#b91c1c','#fff7ed');keeper=[-1.6,1.55]}
 else if(/ซ่อมมือถือ|ถ่ายเอกสาร/.test(T)){const gl=new THREE.MeshStandardMaterial({color:0xe0f2fe,transparent:true,opacity:.4});B(0,.5,ID-1.3,3.2,1,.6,gl,1);B(0,1.02,ID-1.3,3.3,.04,.66,0xe5e7eb);
  for(let i=0;i<8;i++)PR(-1.4+i*.4,.6,ID-1.3,.16,.3,.02);
  if(T.includes('ถ่าย')){[-1.9,1.9].forEach(lx=>{B(lx,.6,1.2,.9,1.2,.7,0xe5e7eb,1);B(lx,1.25,1.2,.9,.1,.7,0x6b7280)});shelfWall(0,ID-.3,w-1.6,'x',3,1.5)}else for(let r=0;r<3;r++)for(let i=0;i<7;i++)PR(-1.8+i*.6,1.1+r*.45,ID-.08,.28,.36,.04);
  board(ID-.06,T.includes('ถ่าย')?'COPY · PRINT':'📱 FIX PHONE','#1e3a8a','#e0f2fe');keeper=[0,ID-.75]}
 else if(/หนังสือ/.test(T)){shelfWall(-hw+.25,ID/2+.26,ID-.96,'z',5,2.2);shelfWall(hw-.25,ID/2+.26,ID-.96,'z',5,2.2);shelfWall(0,ID-.3,w-1.4,'x',5,2.2);B(0,.4,1.8,1.4,.8,.8,wood,1);for(let i=0;i<5;i++){const b=PR(-.5+i*.25,.94,1.8,.2,.29,.05);b.rotation.x=.18}keeper=[1.6,1.5]}
 else if(/ธนาคาร/.test(T)){counter(0,ID-1.1,w-1.2,0x334155,0xe2e8f0);for(let i=-2;i<=2;i++)B(i*1.05,1.4,ID-1.1,.04,.7,.6,new THREE.MeshStandardMaterial({color:0xe0f2fe,transparent:true,opacity:.4}));
  for(let i=0;i<4;i++){B(-1.8+i*.6,.45,1.9,.5,.06,.5,0x1d4ed8);B(-1.8+i*.6,.7,1.68,.5,.5,.06,0x1d4ed8)}bench(-.9,1.86,2.3);zone.obst.push([x+sgn*-.9,fz+sgn*1.85,1.2,.35]);board(ID-.06,'Q 0042  →  3','#0f172a','#22d3ee')}
 else if(/ทอง/.test(T)){const gl=new THREE.MeshStandardMaterial({color:0xfff7d6,transparent:true,opacity:.35}),gold=new THREE.MeshStandardMaterial({color:0xffcc33,emissive:0xffaa00,emissiveIntensity:.5,metalness:.8,roughness:.25});
  [[0,ID-1.1,3.6,.6],[-hw+.5,ID/2-.2,.6,2.2],[hw-.5,ID/2-.2,.6,2.2]].forEach(([lx,lz,cw,cd])=>{B(lx,.45,lz,cw,.9,cd,0x7f1d1d,1);B(lx,1.0,lz,cw,.2,cd,gl);for(let i=0;i<6;i++)B(lx+(cw>1?-cw/2+.3+i*.6:0),.96,lz+(cw>1?0:-cd/2+.2+i*.36),.12,.06,.12,gold)});board(ID-.06,'ร้านทอง 96.5%','#7f1d1d','#ffd36b')}
 else if(/เสื้อผ้า/.test(T)){[[-1.4,1.3],[1.4,1.3],[0,2.6]].forEach(([lx,lz])=>{B(lx,1.45,lz,1.3,.04,.04,steel);B(lx-.6,.72,lz,.04,1.44,.04,steel);B(lx+.6,.72,lz,.04,1.44,.04,steel);zone.obst.push([x+sgn*lx,fz+sgn*lz,.7,.3]);
   {const rk=Folk.solid([0,1,2,3,4,5].flatMap(i=>Folk.garment(col(),i%2,-.5+i*.2,1.4,0,Math.PI/2+.12)));rk.position.set(lx,0,lz);g.add(rk)}});B(hw-.05,1.1,2,.04,1.8,.8,new THREE.MeshStandardMaterial({color:0xcfe8ff,metalness:.9,roughness:.05}));counter(-1.6,ID-.9,1.4,0xf5f5f5,0xf9a8d4);keeper=[-1.6,ID-.3]}
 else{counter(0,ID-1,2.4);shelfWall(-hw+.25,ID/2,ID-.6,'z',4);shelfWall(hw-.25,ID/2-.5,ID-1.8,'z',4);B(0,.4,1.55,1.3,.8,.5,0xe5e7eb,1);for(let i=0;i<4;i++){PR(-.45+i*.3,.95,1.45,.24,.3,.2);PR(-.45+i*.3,.95,1.66,.24,.3,.2)}}
 {const sk=shade(wallC,.52),co=shade(wallC,.93);[-1,1].forEach(e=>{B(e*(hw-.017),.065,ID/2,.034,.13,ID-.04,sk);B(e*(hw-.03),GH-.085,ID/2,.06,.09,ID-.04,co)});B(0,.065,ID-.047,w-.2,.13,.034,sk);B(0,GH-.085,ID-.06,w-.2,.09,.06,co)}
 {const acM=imt(0xf1f5f9),fan=imt(0x374151);B(-hw+.9,GH-.32,ID-.13,1,.28,.2,acM);B(-hw+.9,GH-.425,ID-.233,.88,.035,.012,0x334155);B(-hw+.9,GH-.27,ID-.233,.9,.008,.008,0xb6bec8);B(-hw+1.3,GH-.36,ID-.233,.03,.012,.01,lampM);B(0,GH-.12,ID*.45,.12,.18,.12,fan);[0,1.05,2.1].forEach(a=>{const bl=B(Math.cos(a)*.33,GH-.22,ID*.45+Math.sin(a)*.33,.6,.015,.12,fan);bl.rotation.y=-a});
  const ck=new THREE.MeshBasicMaterial({map:CLOCK});P(hw-.7,GH-.55,ID-.035,.32,.32,ck,Math.PI);
  {const pl=Props.plant(['snake','ball','bamboo'][ZONES.length%3],['stone','clay','dark'][(ZONES.length/3|0)%3],.88);pl.position.set(hw-.215,0,.40);pl.rotation.y=0;g.add(pl)}zone.obst.push([x+sgn*(hw-.215),fz+sgn*.40,.2,.2]);   /* slim: 43 cm between the display stand and the side wall */
  P(0,.016,.45,1.2,.6,imt(0x7f1d1d),0,-Math.PI/2);P(-hw+.012,GH-.42,ID*.5,ID*.8,.38,STRIPM,Math.PI/2);P(hw-.012,GH-.42,ID*.5,ID*.8,.38,STRIPM,-Math.PI/2)}
 if(window.ShopFill)try{ShopFill(T,{B,P,PR,imt,g,hw,ID,GH,zone,x,fz,sgn,shopCol,shelfWall})}catch(e){console.warn('shop fill',T,e)}   /* fill.js: the goods and tools of each trade */
 bakeLight(zone,floor,wm,w,ID,GH,x,fz,sgn,floorC,wallC,T);
 /* shop window: tiered display with this shop's goods, a promo poster on the glass, OPEN sign on the door, colour band along the glass foot */
 {const C=new THREE.Color(shopCol||'#888').getHex(),wx=hw-1.15,ad=SHOPAD[T]||['🛍','ยินดีต้อนรับ'];
  B(0,GH-.12,.22,w-.5,.04,.1,lampM);[-1,1].forEach(s=>B(s*(hw/2+.6),.14,.02,hw-.6,.28,.02,C));
  if(/ทอง|ธนาคาร|คลินิก|ก๋วยเตี๋ยว/.test(T)){}
  else if(/เสื้อผ้า/.test(T))[-1,1].forEach(s=>{const mx=s*wx;B(mx,.04,.4,.5,.08,.5,0xe5e7eb,1);const dm=Folk.dummy(PICK([0xc0397a,0x2563eb,0xf59e0b,0x10b981]),PICK([0x1f2937,0x7a5a44,0xe8e2d8]),s>0);dm.scale.setScalar(.86);dm.position.set(mx,.08,.4);dm.rotation.y=Math.PI;g.add(dm)});
  else [-1,1].forEach(s=>{const mx=s*wx;B(mx,.22,.32,1.4,.44,.42,0xf8fafc,1);B(mx,.445,.32,1.44,.03,.46,C);B(mx,.58,.42,1.3,.25,.2,0xf1f5f9);
   for(let i=0;i<4;i++){PR(mx-.48+i*.32,.45+.15,.24,.22,.28,.16);PR(mx-.48+i*.32,.705+.16,.42,.22,.3,.16)}});
  const post=new THREE.MeshBasicMaterial({map:tex(256,128,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle=shopCol||'#555';c.fillRect(7,7,W-14,H-14);
   c.textAlign='center';c.textBaseline='middle';c.font=`46px ${World.FT}`;c.fillText(ad[0],40,H/2);c.fillStyle='#fff';const f=s=>{c.font=`bold ${s}px ${World.FT}`;return c.measureText(ad[1]).width>W-90?f(s-2):s};f(30);c.fillText(ad[1],W/2+28,H/2)})});
  P(-wx,1.32,.04,1.1,.55,post,Math.PI);
  const op=new THREE.MeshBasicMaterial({map:OPENTEX||(OPENTEX=tex(128,64,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#16a34a';c.fillRect(4,4,W-8,H-8);c.fillStyle='#fff';c.font=`bold 30px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('OPEN',W/2,H/2+1)}))});
  P(0,1.7,.05,.36,.18,op,Math.PI)}
 zone.keeper=keeper;return zone}

/* each trade letters its own sign: hand-brush for cafés, serif for books, script for flowers, slanted for tech… */
const LETTER=[[/กาแฟ|คาเฟ่|ก๋วยเตี๋ยว|อาหาร/,'','Sriracha'],[/เบเกอรี่|ไอศกรีม|ขนม|ดอกไม้/,'','Itim'],[/ทอง|นาฬิกา|เสื้อผ้า/,'','Chonburi'],[/หนังสือ|ถ่ายเอกสาร/,'bold','Pridi'],[/มือถือ|เกม|ไอที|คอม/,'italic bold','Kanit'],[/ยา|คลินิก|ธนาคาร/,'bold','Prompt']];
const letter=name=>{const l=LETTER.find(l=>l[0].test(name))||[0,'bold','Mitr'];return px=>`${l[1]} ${px}px "Sign ${l[2]}",${World.FT}`};
const HOUSES=[['#e9dcc6','#9c6b3d','ร้านกาแฟ','#7a4a2a'],['#cfe0e8','#2f6f8f','ร้านยา','#1f8a4c'],['#e6dff2','#6c4fa3','มินิมาร์ท','#c0392b'],['#f0dca8','#b9770e','ก๋วยเตี๋ยว','#b9770e'],['#d7e8d1','#3f7d4a','ซ่อมมือถือ','#2a6fdb'],
 ['#f1d4d4','#a33b3b','ร้านหนังสือ','#6c3483'],['#d9e3e2','#47606b','ธนาคาร','#34495e'],['#efe4cf','#8a6d3b','ร้านเบเกอรี่','#a04000'],['#dce3ef','#3a4f7a','ร้านถ่ายเอกสาร','#1b4f72'],['#f3e6d0','#9a5b2e','ร้านทอง','#b8860b'],
 ['#e0e6d6','#5b7a3a','คลินิก','#16a085'],['#ece0e8','#7b3f6e','ร้านเสื้อผ้า','#c0397a']];
const PIPE=mt(0x9aa0a6,{roughness:.6}),GRATE=mt(0xffffff,{map:tex(64,64,c=>{c.fillStyle='#6d737b';c.fillRect(0,0,64,64);c.fillStyle='#17191d';for(let i=0;i<5;i++)c.fillRect(9,9+i*10,46,5)}),roughness:.7,metalness:.3}),METER=mt(0xd6d3cb,{roughness:.7});
const SEEN={};
function house(x,z,w,d,floors,face,o){const h=floors*3.1+.5,side=mt(new THREE.Color(o.base).multiplyScalar(.72).getHex(),{roughness:.95});
 const shutter=!o.noInt&&!o.arcade&&SEEN[o.shop]&&Math.random()<.3,first=o.noInt||o.arcade||(SEEN[o.shop]=1),   /* only a duplicate shop may be shuttered: the bank, gold shop, pharmacy… always open */open=!shutter&&!o.noInt,GH=96*h/(24+96*floors),ID=o.arcade?6.3:Math.min(4,d-1.5),fz=z+face*(d/2+.015);
 if(open){box(x,(h+GH)/2,z,w,h-GH,d,side,scene,false);if(!o.room)box(x,GH/2,z-face*ID/2,w,GH,d-ID,side,scene,false);   /* room: the MFC dining hall is behind this shop */o.arcade?arcadeRoom(x,fz-face*.012,w,ID,GH):interior(x,fz-face*.012,w,ID,GH,face,o.shop,o.shopCol)}else box(x,h/2,z,w,h,d,side,scene,false);
 const HT=houseTex(Object.assign({floors,win:o.win=w>7?4:3,balcony:false,shutter,open,w},o)),hm=mt(0xffffff,{map:HT.map,emissive:0xffffff,emissiveMap:HT.emi,emissiveIntensity:0,transparent:open,roughness:.85,side:open?THREE.DoubleSide:THREE.FrontSide});houseMats.push(hm);   /* DoubleSide: จากข้างในร้านจะเห็นประตู/กรอบหน้าต่างด้วย */
 plane(x,h/2,fz,w,h,hm,face<0?Math.PI:0);
 box(x,h+.2,fz-face*.09,w-.04,.4,.16,mt(new THREE.Color(o.trim).getHex()),scene,false);
 frontKit(x,fz,w,h,GH,floors,face,o,HT.wins,HT.H);
 if(!o.noInt&&!o.arcade){const sh=24*h/(24+96*floors)*.94;   /* shop name on its own high-resolution board, clear of the awning above and the glass below */
  plane(x,GH-sh/.94/2,fz+face*.02,w-.1,sh,new THREE.MeshBasicMaterial({map:tex(1024,128,(c,W,H)=>{c.fillStyle=o.shopCol;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(0,0,W,5);c.fillRect(0,H-5,W,5);const F=letter(o.shop);c.fillStyle='rgba(0,0,0,.32)';fitText(c,o.shop,W/2+4,H/2+6,W*.8,H*.76,104,F);c.fillStyle='#fffaf0';fitText(c,o.shop,W/2,H/2,W*.8,H*.76,104,F)})}),face<0?Math.PI:0)}
 if(!o.arcade){const awm=mt(0xffffff,{map:awTex(o.shopCol,0),roughness:.8}),aw=new THREE.Mesh(new THREE.BoxGeometry(w-.6,.04,.72),awm);aw.rotation.x=face*.22;add(aw,x,GH+.34,fz+face*.35);   /* the whole awning, fringe included, hangs above the name board */
  {const sm=mt(new THREE.Color(o.shopCol).getHex(),{roughness:.8,side:THREE.DoubleSide}),tri=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.7,-.16),new THREE.Vector2(0,-.16)]);[-1,1].forEach(sd=>{const sp=new THREE.Mesh(new THREE.ShapeGeometry(tri),sm);sp.rotation.y=face<0?Math.PI/2:-Math.PI/2;add(sp,x+sd*(w-.6)/2,GH+.42,fz)})}   /* side cheeks close the ends */
  const vm=new THREE.MeshStandardMaterial({map:awTex(o.shopCol,1),roughness:.8,transparent:true,alphaTest:.5,side:THREE.DoubleSide}),va=new THREE.Mesh(new THREE.PlaneGeometry(w-.6,.16).translate(0,-.08,0),vm);va.rotation.y=face<0?Math.PI:0;va.userData.live=1;add(va,x,GH+.26,fz+face*.71);SWING.push({o:va,ax:'x',a:.16,f:2.6,ph:Math.random()*6});
  if(open){const ad=SHOPAD[o.shop]||['🛍',o.shop],bx0=x+(w/2-.5)*(Math.random()<.5?-1:1),bm=mt(new THREE.Color(o.shopCol).getHex());
   box(bx0,4.42,fz+face*.78,.045,.045,1.56,0x374151,scene,false);box(bx0,4.2,fz+face*.05,.05,.5,.05,0x374151,scene,false);
   const bt=tex(128,128,(c,W,H)=>{c.fillStyle=o.shopCol;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.fillRect(6,6,W-12,H-12);c.fillStyle=o.shopCol;c.fillRect(10,10,W-20,H-20);c.textAlign='center';c.textBaseline='middle';c.font=`54px ${World.FT}`;c.fillText(ad[0],W/2,H/2-12);
    c.fillStyle='#fff';const n=o.shop.replace(/^ร้าน/,'');let s=24;do{c.font=letter(o.shop)(s);s-=2}while(c.measureText(n).width>W-24&&s>10);c.fillText(n,W/2,H-28)}),sm=new THREE.MeshBasicMaterial({map:bt});
   {const sg=new THREE.Mesh(new THREE.BoxGeometry(.05,.72,.72).translate(0,-.4,0),sm);sg.userData.live=1;add(sg,bx0,4.4,fz+face*1.14);SWING.push({o:sg,ax:'x',a:.07,f:1.5,ph:Math.random()*6})}}}
 if(Math.random()<.6){const tk=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.9,14),mt(PICK([0x3b82c4,0x9aa0a8,0xd4d8dc])));tk.position.set(x+RR(-w/3,w/3),h+.45,z);scene.add(tk)}
 {const px=x+(Math.random()<.5?-1:1)*(w/2-.1),fo=face;   /* รางน้ำฝน + ท่อน้ำทิ้ง + ตะแกรงท่อระบาย + มิเตอร์ไฟ */
  box(x,h-.08,fz+fo*.16,w,.12,.18,PIPE,scene,false);box(px,h/2,fz+fo*.1,.1,h,.1,PIPE,scene,false);box(px,.09,fz+fo*.2,.1,.1,.24,PIPE,scene,false);
  box(px,.004,fz+fo*.5,.34,.02,.34,GRATE,scene,false);box(px-Math.sign(px-x)*.17,1.5,fz+fo*.07,.2,.3,.1,METER,scene,false)}
 return h}
let hi=0;const nextH=()=>{const h=HOUSES[(hi++)%HOUSES.length];return{base:h[0],trim:h[1],shop:h[2],shopCol:h[3]}};
const sideH={};
[[-9.15,4],[9.15,3],[-15.2,3],[15.2,4],[-21.25,5],[21.25,3],[-27.3,3],[27.3,4]].forEach(([x,fl])=>{sideH[x]=occ(()=>house(x,-.5,6,9,fl,-1,x==-9.15?Object.assign(nextH(),{arcade:1,shop:'ร้านตู้เกม',shopCol:'#5b21b6',trim:'#4c2a8a',base:'#d9cdf0'}):nextH()))});
const oppH={};for(let i=0;i<10;i++){const x=-27+i*6;oppH[x]=occ(()=>house(x,-21,6,6,3+((i*7)%3),1,nextH()))}
/* ส่วนขยายเมือง: ตึกแถวเพิ่มทั้งสองฝั่ง + ร้านแบบใหม่ */
{const H2={'ร้านอุปกรณ์ไอที':['#dfe7f1','#334155','#0ea5e9'],'ร้านไอศกรีม':['#fde2ec','#be185d','#ec4899'],'ร้านดอกไม้':['#e7f3df','#4d7c0f','#65a30d'],'ร้านเกม':['#e4dcf7','#5b21b6','#7c3aed']},
 hx=t=>{const q=HOUSES.find(q=>q[2]==t),h=H2[t]||[q[0],q[1],q[3]];return{base:h[0],trim:h[1],shop:t,shopCol:h[2]}};
 [[-35.7,4,'ร้านอุปกรณ์ไอที'],[35.7,3,'ร้านไอศกรีม'],[-41.75,3,'ร้านเกม'],[41.75,5,'ร้านดอกไม้']].forEach(([x,fl,t])=>{sideH[x]=occ(()=>house(x,-.5,6,9,fl,-1,Object.assign(hx(t),{room:x==35.7})))});
 [[-41.4,4,'มินิมาร์ท'],[-35.4,3,'ร้านดอกไม้'],[35.4,5,'ก๋วยเตี๋ยว'],[41.4,3,'ร้านเบเกอรี่']].forEach(([x,fl,t])=>{oppH[x]=occ(()=>house(x,-21,6,6,fl,1,hx(t)))});

 /* ตรอกซอกซอย: ช่องระหว่างตึก เดินเข้าได้ถึงกำแพงท้ายซอย (zA = ขอบทางเท้า, zB = ท้ายซอย) */
 const conc=mt(0xffffff,{map:rep(tex(256,256,(c,w,h)=>{c.fillStyle='#8a8c90';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=i%3?'rgba(60,60,60,.18)':'rgba(255,255,255,.12)';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
   c.strokeStyle='rgba(40,40,40,.45)';c.lineWidth=1.5;for(let i=0;i<5;i++){c.beginPath();let x=Math.random()*w,y=Math.random()*h;c.moveTo(x,y);for(let k=0;k<5;k++){x+=RR(-30,30);y+=RR(-30,30);c.lineTo(x,y)}c.stroke()}
   c.fillStyle='rgba(20,90,30,.25)';c.fillRect(0,0,14,h)}),1,3),roughness:.95}),
  wallT=mt(0xffffff,{map:rep(tex(256,128,(c,w,h)=>{c.fillStyle='#b9b3a8';c.fillRect(0,0,w,h);c.strokeStyle='rgba(80,70,60,.35)';for(let y=0;y<h;y+=16){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();for(let x=(y/16)%2*16;x<w;x+=32){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+16);c.stroke()}}
   const g=c.createLinearGradient(0,h*.6,0,h);g.addColorStop(0,'rgba(40,70,30,0)');g.addColorStop(1,'rgba(40,70,30,.45)');c.fillStyle=g;c.fillRect(0,0,w,h)}),2,1),roughness:.95}),
  binM=mt(0x1f7a3a,{roughness:.6}),cableM=mt(0x111111),sideM=mt(0xffffff,{map:tex(1024,1024,(c,w)=>{const h=560;const G=c.createLinearGradient(0,0,0,h);G.addColorStop(0,'#cfc3ae');G.addColorStop(1,'#bfb199');c.fillStyle=G;c.fillRect(0,0,w,h);c.fillStyle='#7f9a94';c.fillRect(0,h*.66,w,h);c.fillStyle='#5f7772';c.fillRect(0,h*.655,w,5);
   for(let i=0;i<2600;i++){c.fillStyle=Math.random()<.5?'rgba(70,60,48,.07)':'rgba(255,255,255,.08)';c.fillRect(Math.random()*w,Math.random()*h,RR(1,5),RR(1,3))}
   for(let i=0;i<14;i++){const x=RR(0,w),l=RR(60,260),q=c.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(60,52,40,.34)');q.addColorStop(1,'rgba(60,52,40,0)');c.fillStyle=q;c.fillRect(x,0,RR(4,16),l)}const D=c.createLinearGradient(0,h*.80,0,h);D.addColorStop(0,'rgba(38,52,30,0)');D.addColorStop(1,'rgba(38,52,30,.6)');c.fillStyle=D;c.fillRect(0,h*.8,w,h*.2);
   c.strokeStyle='rgba(70,60,48,.5)';c.lineWidth=1.6;for(let i=0;i<7;i++){let x=RR(0,w),y=RR(0,h*.6);c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=RR(-22,22);y+=RR(8,34);c.lineTo(x,y)}c.stroke()}
   c.fillStyle='#8d8272';c.fillRect(0,h,w,288);for(let j=-1;j<9;j++)for(let i=-1;i<17;i++){c.fillStyle=['#a45f45','#9a563d','#b06c50','#8f4e38','#a8654a'][Math.random()*5|0];const X=i*64+(j%2)*32+3,Y=576+j*32+3;if(Y<h)continue;c.fillRect(X,Y,58,26);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(X,Y+22,58,4);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(X,Y,58,3)}
   c.fillStyle='#7d7263';c.fillRect(512,848,512,176);c.fillStyle='#f6f1e4';c.fillRect(0,848,512,176);
   [['#f6e7a8','#b3121f','ให้เช่าห้อง'],['#f6f1e4','#1d4f8f','ซ่อมแอร์'],['#f7d9d9','#1f7a55','รับจ้างทั่วไป'],['#fdf6e0','#a3341f','หาแมวหาย']].forEach(([b,k,t_],i)=>{c.save();c.translate(i*128,848);c.fillStyle=b;c.fillRect(0,0,128,176);c.translate(0,8);c.fillStyle=k;c.font='bold 27px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t_,64,34,108);c.globalAlpha=.55;for(let q=0;q<5;q++)c.fillRect(16,64+q*17,q==4?54:96,6);c.restore()})}),roughness:.95}),acM=mt(0xe5e7eb,{roughness:.5}),pipeM=mt(0x6b7280,{metalness:.4,roughness:.5}),tubeM=new THREE.MeshBasicMaterial({color:0x666666}),grill=new THREE.MeshBasicMaterial({map:tex(64,64,(c)=>{c.fillStyle='#d1d5db';c.fillRect(0,0,64,64);c.strokeStyle='#4b5563';c.lineWidth=2;for(let r=4;r<30;r+=5){c.beginPath();c.arc(32,32,r,0,7);c.stroke()}c.beginPath();c.moveTo(4,32);c.lineTo(60,32);c.moveTo(32,4);c.lineTo(32,60);c.stroke()})});
 let soiN=0;const soiGlow=soiGlowRef[0]=new THREE.MeshBasicMaterial({map:tex(128,128,(c,w,h)=>{const g=c.createRadialGradient(w*.25,h/2,0,w*.25,h/2,w*.75);g.addColorStop(0,'rgba(200,235,255,.9)');g.addColorStop(1,'rgba(200,235,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});
 sideM.map.wrapS=THREE.RepeatWrapping;   /* walls longer than one picture start it again instead of smearing its last column */
 /* one wall of a soi, WF thick. Where the plaster has come off there is a real hole with bricks behind it; piers, a beam, a plinth, a back door, a barred window, meters and pipes stand out from it.
    side -1: the wall at x0, +1: at x1 · s runs along the wall to the reader's right, so posters are never reversed · busy: world z of things that hang on it already · returns the parts for the soi's one mesh */
 const WF=.11,soiWall=(side,X,za,zb,y0,y1,o={})=>{const T=THREE,L=zb-za,ry=side<0?Math.PI/2:-Math.PI/2,oz=side<0?zb:za,S_=z=>side<0?zb-z:z-za,W=6.4,b=Props.bag(),B=(k,w,h,d,s,y,z=d/2)=>Props.put(b,new T.BoxGeometry(w,h,d),k,s,y,z),C=(k,r,h,s,y,z,rx=0,rz=0)=>Props.put(b,new T.CylinderGeometry(r,r,h,10),k,s,y,z,rx,0,rz);
  const n=Math.max(1,Math.round((L-.26)/3)),piers=o.plain?[]:Array.from({length:n+1},(_,i)=>.13+i*(L-.26)/n),hit=(a,b_,s0,s1)=>a<s1&&b_>s0;
  const uo=RR(0,W);
  const used=[...piers.map(p=>[p-.2,p+.2,0,9]),...(o.busy||[]).map(([z,w,l,h])=>[S_(z)-w,S_(z)+w,l,h])],free=(s0,s1,l,h)=>s0>.1&&s1<L-.1&&!used.some(r=>hit(s0,s1,r[0],r[1])&&l<r[3]&&h>r[2]),spot=(w,l,h)=>{for(let k=0;k<60;k++){const s=RR(w,L-w);if(free(s-w,s+w,l,h)){used.push([s-w-.12,s+w+.12,l,h]);return s}}return null};
  const holes=[],rect=(s,w,l,h)=>[[s-w,l],[s+w,l],[s+w,h],[s-w,h]],sh=new T.Shape([[0,y0],[L,y0],[L,y1],[0,y1]].map(p=>new T.Vector2(...p)));let door=null;
  if(!o.plain){if(o.door){door=spot(.56,0,2.5);if(door!=null){const s=door,k=PICK(['#3f6f5c','#35607f','#7a4a30','#5b6470']),fr='#d9d2c2';holes.push([rect(s,.44,.02,2.06),0]);B(k,.86,2.02,.03,s,1.02,.045);[[.52,.62],[1.42,.86]].forEach(([y,h])=>B(tone2(k,1.22),.62,h,.02,s,y,.066));for(let i=0;i<4;i++)B(tone2(k,.6),.5,.022,.02,s,1.62+i*.06,.082);C('#d9b45a',.022,.05,s+.34,1.0,.09,Math.PI/2);
    [-1,1].forEach(e=>B(fr,.08,2.14,WF+.04,s+e*.48,1.07));B(fr,1.12,.10,WF+.05,s,2.13);B('#8f8a80',1.06,.10,WF+.20,s,.05);Props.put(b,new T.BoxGeometry(1.24,.035,.5),PICK(['#9a4a3a','#4d7a63','#5b7f9c']),s,2.38,WF+.23,.28);[-1,1].forEach(e=>Props.put(b,new T.BoxGeometry(.03,.03,.46),'#5b636d',s+e*.5,2.29,WF+.2,-.5))}}
   const s=spot(.52,1.2,2.4);if(s!=null){holes.push([rect(s,.40,1.38,2.2),0]);B('#22303d',.8,.82,.02,s,1.79,.04);B('#4c6478',.34,.76,.01,s-.19,1.79,.056);const fr='#efe9dc';B(fr,.04,.82,.05,s,1.79,.07);B(fr,.8,.04,.05,s,1.95,.07);[-1,1].forEach(e=>B(fr,.07,.96,WF+.03,s+e*.435,1.79));B(fr,.94,.07,WF+.03,s,2.235);B('#cfc6b4',1.04,.07,WF+.10,s,1.345);for(let i=-3;i<4;i++)B('#3a4048',.018,.84,.018,s+i*.115,1.79,WF+.05);[1.5,2.08].forEach(y=>B('#3a4048',.84,.022,.022,s,y,WF+.05))}
   const m=spot(.2,1.3,3.2);if(m!=null){B('#cfd3d6',.24,.32,.12,m,1.72,WF+.06);C('#e8eef2',.075,.05,m,1.77,WF+.14,Math.PI/2);B('#39424d',.12,.035,.01,m,1.64,WF+.125);C('#8b939c',.014,1.4,m-.06,2.58,WF+.03);C('#8b939c',.014,1.4,m+.06,2.58,WF+.03);[2.2,2.8].forEach(y=>B('#59626d',.2,.03,.05,m,y,WF+.03))}
   const p=spot(.12,0,3.4);if(p!=null){C('#7b858f',.05,y1-.35,p,(y1-.35)/2+.18,WF+.07);Props.put(b,new T.CylinderGeometry(.05,.05,.22,10),'#7b858f',p,.14,WF+.14,Math.PI/2-.5);[.7,1.7,2.8].forEach(y=>B('#4b545e',.16,.045,.13,p,y,WF+.05))}}
  const sheets=o.plain?[]:[0,1,2,3].map(i=>[i,spot(.17,1.45,2.15)]).filter(q=>q[1]!=null&&Math.random()<.8);
  /* patches of missing plaster */
  for(let k=0,m=0;k<260&&m<L/1.35;k++){const R=RR(.20,.46)*(k<120?1:.75),s=RR(.3+R,L-.3-R),y=RR(y0+.55+R,y1-.4-R);if(!(y>y0+.5)||!free(s-R*1.35,s+R*1.35,y-R,y+R))continue;used.push([s-R*1.5,s+R*1.5,y-R*1.1,y+R*1.1]);m++;const q=RR(0,6),P=[];for(let i=0;i<22;i++){const a=i/22*6.283,r=R*(.84+.15*Math.sin(a*3+q)+.09*Math.sin(a*5+q*2)+RR(-.05,.05));P.push([s+Math.cos(a)*r*1.3,y+Math.sin(a)*r*.85])}holes.push([P,1])}
  const g=new T.Group();g.position.set(X,0,oz);g.rotation.y=ry;scene.add(g);g.updateMatrixWorld(true);
  const at=geo=>{geo.applyMatrix4(g.matrixWorld).translate(-X,0,-oz);const e=new T.Mesh(geo,sideM);e.position.set(X,0,oz);e.receiveShadow=e.castShadow=true;scene.add(e)},lay=(geo,z,f)=>{const p=geo.attributes.position,u=geo.attributes.uv||new T.BufferAttribute(new Float32Array(p.count*2),2);for(let i=0;i<p.count;i++)u.setXY(i,...f(p.getX(i),p.getY(i)));geo.setAttribute('uv',u);if(z)geo.translate(0,0,z);return at(geo)},pl=(s,y)=>[(s+uo)/W,.453125+y/3.5*.546875],broken=()=>[.75,.085];
  holes.forEach(([P])=>sh.holes.push(new T.Path(P.map(p=>new T.Vector2(...p)))));lay(new T.ShapeGeometry(sh),WF,pl);
  /* the broken edge all round each hole, looking inwards */
  {const P=[],N=[],U=[];holes.forEach(([H])=>{const cs=H.reduce((a,p)=>a+p[0],0)/H.length,cy=H.reduce((a,p)=>a+p[1],0)/H.length;H.forEach((p,i)=>{const q=H[(i+1)%H.length];let nx=q[1]-p[1],ny=p[0]-q[0],l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx*(cs-p[0])+ny*(cy-p[1])<0){nx=-nx;ny=-ny}const V=[[p,WF],[q,WF],[q,.03],[p,.03]],a=V.map(([v,z])=>[v[0],v[1],z]),e1=a[1].map((v,j)=>v-a[0][j]),e2=a[2].map((v,j)=>v-a[0][j]),cr=e1[1]*e2[2]-e1[2]*e2[1],cq=e1[2]*e2[0]-e1[0]*e2[2];(cr*nx+cq*ny>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]).forEach(j=>{P.push(...a[j]);N.push(nx,ny,0);U.push(...broken())})})});
   if(P.length){const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(P,3));r.setAttribute('normal',new T.Float32BufferAttribute(N,3));r.setAttribute('uv',new T.Float32BufferAttribute(U,2));at(r)}}
  sheets.forEach(([i,s])=>{const q=new T.PlaneGeometry(.30,.40,1,1),u=q.attributes.uv;for(let j=0;j<4;j++)u.setXY(j,(i+.02+.96*u.getX(j))/8,.008+u.getY(j)*.156);q.rotateZ(RR(-.08,.08)).translate(s,1.82+RR(-.12,.12),WF+.006);at(q)});
  holes.forEach(([P,brick])=>{if(!brick)return;const cs=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length,q=Math.random();lay(new T.ShapeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p)))),.03,(s,y)=>[q+(s-cs)/3.6,.3125+(y-cy)/3.6])});scene.remove(g);
  /* frame of the building */
  const con='#a99f8c';if(y0<.1){const cut=door!=null?[[0,door-.52],[door+.52,L]]:[[0,L]];cut.forEach(([a,e])=>B('#566e69',e-a,.40,WF+.05,(a+e)/2,.2))}piers.forEach(p=>B(con,.26,y1-y0,WF+.07,p,(y0+y1)/2));B(tone2(con,.96),L,.24,WF+.10,L/2,y1-.12);B(tone2(con,.78),L+.02,.06,WF+.17,L/2,y1+.03);
  return[Props.geo(b),X,0,oz,ry]};
 const alley=(x0,x1,zA,zB)=>{const dir=Math.sign(zB-zA),cx=(x0+x1)/2,wd=x1-x0,L=Math.abs(zB-zA),mz=(zA+zB)/2,A={x0,x1,zA,zB,dir,obst:[]};ALLEYS.push(A);const n=++soiN;
  plane(cx,.012,mz,wd,L,conc,0,-Math.PI/2);const PR=[],AC=[[0,zA+dir*1.6],[1,zA+dir*L*.55],[0,zA+dir*L*.75]],lz=zA+dir*L*.4,ly=n==8?3.2:n>1?2.6:3.7,za=Math.min(zA,zB)-(n==8?.42:0),zb=Math.max(zA,zB),busy=k=>[...AC.filter(a=>a[0]==k).map((a,i)=>[a[1],.62,1.5,3.1]),[lz,.1,ly-.3,ly+.2],...(k?[[zA+dir*2.5,1.1,0,1.25]]:[]),...(k?(n>1&&n<8?[[zB-dir*.8,.8,0,1.1]]:[]):n>1&&n<8?[[zB-dir*1.4,1,0,1.3]]:[]),[zA+dir*.45,.75,0,3.4]];   /* what already hangs on a wall or stands against it */
  {const b=Props.bag();Props.put(b,new THREE.BoxGeometry(.05,.13,1.04),'#e4e7ea',WF+.02,2.9,0);[-1,1].forEach(e=>Props.put(b,new THREE.BoxGeometry(.09,.09,.06),'#c3c8cd',WF+.06,2.9,e*.48));PR.push([Props.geo(b),x0,0,mz])}   /* the lamp's holder */
  PR.push(soiWall(-1,x0,za,zb,0,3.5,{busy:[...busy(0),[mz,.6,2.7,3.1],...(n==1?[[-.35,.66,0,2.3]]:[])],door:n!=1&&n!=8}));   /* soi 1 keeps a bare stretch for the hidden panel (glitch.js) */
  if(n==1)PR.push(soiWall(1,x1,-5,-.7,0,3.5,{busy:busy(1)}),soiWall(1,x1,2,4.2,0,3.5,{plain:1}),soiWall(1,x1,-.7,2,2.5,3.5,{plain:1}));else PR.push(soiWall(1,x1,za,zb,0,3.5,{busy:busy(1),door:n==1||n==8||n%2}));   /* shop interiors only have inward-facing walls */if(n<8){box(cx,1.6,zB+dir*.12,wd+.1,3.2,.24,wallT,scene,false);if(n>1){const b=Props.bag(),B=(k,w,h,d,x,y)=>Props.put(b,new THREE.BoxGeometry(w,h,d),k,x,y,d/2);B('#8f8a7e',wd,.36,.09,0,.18);[-1,0,1].forEach(e=>(e||wd>3)&&B('#a7a194',.26,3.2,.13,e*(wd/2-.24),1.6));B('#8a8477',wd+.1,.1,.22,0,3.24);PR.push([Props.geo(b),cx,0,zB,dir>0?Math.PI:0])}}   /* Soi 8 has no end wall: it leads into the park */
  /* ป้ายซอยสีน้ำเงินแบบไทย ที่ปากซอย */
  const px=n==4||n==8?x1-.12:x0+.12,pz=zA-dir*.45;   /* by the soi's inner corner: the outer one is hidden behind the building over the road */box(px,1.5,pz,.08,3,.08,pipeM,scene,false);SOB.push([px,pz,.12]);
  {const sm=new THREE.MeshBasicMaterial({map:tex(512,220,text('#1d4ed8','#fff','ซอย '+n,180,'SOI '+n))}),sz=pz-dir*.5;   /* one face each side of a thin frame: readable from both directions */
   const fr=new THREE.Mesh(new THREE.BoxGeometry(.03,.51,1.11),mt(0xe5e7eb));fr.position.set(px,2.75,sz);scene.add(fr);
   [-1,1].forEach(s=>{const sp=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.45),sm);sp.position.set(px+s*.024,2.75,sz);sp.rotation.y=s*Math.PI/2;scene.add(sp)})}
  const bin=(bx,bz,k)=>{PR.push([Props.binGeo(k),bx,.012,bz,-Math.PI/2+(k?.06:-.04)]);A.obst.push([bx,bz,.32,.32])};
  bin(x1-.52,zA+dir*2.15);bin(x1-.52,zA+dir*2.85,'#3f79b8');
  /* คอมแอร์ + ท่อน้ำทิ้ง + ท่อประปาบนผนังตึก */
  AC.forEach(([k,az],i)=>PR.push([Props.acGeo(i),k?x1-WF:x0+WF,2.35+i*.2,az,(k?-1:1)*Math.PI/2]));
  /* ราวตากผ้า */
  box(cx,ly,lz,wd,.015,.015,pipeM,scene,false);
  for(let i=0;i<4;i++){PR.push([Props.clothGeo(PICK(['#d96a5b','#5b8fc7','#e6c35c','#f3f1ea','#7fb58a','#e39ab4']),i%3),x0+.4+i*(wd-.8)/3,ly,lz])}
  /* สายไฟระโยงระยาง */
  for(let i=0;i<3;i++){const z0=zA+dir*(1+i*(L-2)/2.4),z1=z0+RR(-.7,.7),y=3.12+i*.1,t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0+WF,y,z0),new THREE.Vector3(cx,y-.32,(z0+z1)/2),new THREE.Vector3(x1-WF,y,z1)),14,.012,5,false),cableM);scene.add(t);[[x0+WF+.02,z0],[x1-WF-.02,z1]].forEach(([X,Z])=>box(X,y,Z,.06,.09,.09,pipeM,scene,false))}   /* from a hook on one wall to a hook on the other */
  /* มอเตอร์ไซค์จอดท้ายซอย + กระถางต้นไม้ */
  if(n>1&&n<8){const bz=zB-dir*1.4,bx=x0+.66,bk=new THREE.Group();bk.position.set(bx,0,bz);bk.rotation.y=Math.PI/2;scene.add(bk);
   bk.add(Folk.scooter(PICK([0xb91c1c,0x1d4ed8,0x20242c,0xf0f0ee,0x0f8f7a])));
   A.obst.push([bx,bz,.25,.7])}
  if(n>1&&n<8)[[x1-.42,zB-dir*.52],[x1-.42,zB-dir*1.17]].forEach(([qx,qz],i)=>{PR.push([Props.plantGeo(i?'broad':'bloom',i?'clay':'stone',n),qx,.012,qz,n]);A.obst.push([qx,qz,.2,.2])});
  {const m=Props.join(PR,cx,mz);scene.add(m);DIST.push(m)}   /* everything small in this soi is one mesh, hidden from far away */
  /* หลอดนีออนตอนกลางคืน */
  const tb=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.9),tubeM);tb.position.set(x0+WF+.08,2.9,mz);tb.userData.live=1;scene.add(tb);SOI_TUBES.push(tb);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(wd,Math.min(L,7)),soiGlow);pl.rotation.x=-Math.PI/2;pl.position.set(cx,.03,mz);pl.visible=false;scene.add(pl);SOI_TUBES.push(pl)};
 alley(30.3,32.7,-5,4.2);alley(-32.7,-30.3,-5,4.2);alley(44.75,48.9,-5,4.2);alley(-48.9,-44.75,-5,4.2);
 alley(30,32.4,-18,-23.8);alley(-32.4,-30,-18,-23.8);alley(44.4,48.9,-18,-23.8);alley(-48.9,-44.4,-18,-23.8);
 /* เงาจางตามรอยต่อ (ผนัง-ทางเท้า, ขอบฟุตบาท-ถนน): ทุกแถบรวมเป็น mesh เดียว */
 {const segs=(z,excl)=>{const cut=ALLEYS.filter(a=>a.zA==excl).map(a=>[a.x0,a.x1]).sort((p,q)=>p[0]-q[0]);let x=-48.9;const out=[];cut.forEach(([a,b])=>{if(a>x)out.push([x,a]);x=Math.max(x,b)});if(x<48.9)out.push([x,48.9]);return out};
  const pos=[],uv=[],quad=(x0,x1,z0,z1,y,dark0)=>{pos.push(x0,y,z0,x1,y,z0,x1,y,z1,x0,y,z0,x1,y,z1,x0,y,z1);const a=dark0?0:1,b=1-a;uv.push(0,a,1,a,1,b,0,a,1,b,0,b)};
  segs(-5,-5).forEach(([a,b])=>quad(a,b,-5.02,-5.6,.006,1));segs(-18,-18).forEach(([a,b])=>quad(a,b,-17.97,-17.4,.006,1));
  quad(-75,75,-8.0,-8.35,-.034,1);quad(-75,75,-15.0,-14.65,-.034,1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const at=tex(4,64,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=gr;c.fillRect(0,0,w,h)});
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:at,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=1;scene.add(m)}
 /* ปลายถนน: ตึกคร่อมถนนมีอุโมงค์ให้รถลอด (รถวนกลับในความมืดท้ายอุโมงค์ ที่ ±75) */
 const gm=mt(0xffffff,{map:rep(facade('#9aa3ad','#4f5f72','','#6b7280'),1,2),roughness:.9});
 /* inside the tunnel, 22 m deep: tiled walls, a striped guard line, lamps with their light on wall and road (painted, so it costs one draw call). Veils one behind the other take the light away, and with it the place where traffic turns round */
 const tun=new THREE.MeshBasicMaterial({map:tex(1024,860,(c,w,h)=>{const M=w/22,L_=[2.2,6.6,11,15.4,19.8].map(x=>x*M),part=(y,H,k,f)=>{c.save();c.beginPath();c.rect(0,y,w,H);c.clip();c.translate(0,y);c.fillStyle=k;c.fillRect(0,0,w,H);f(H);c.restore()},pool=(x,y,r,a,sy=1)=>{c.save();c.translate(x,y);c.scale(1,sy);const g=c.createRadialGradient(0,0,4,0,0,r);g.addColorStop(0,`rgba(255,222,168,${a})`);g.addColorStop(.5,`rgba(255,206,140,${a*.42})`);g.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()};
   part(0,214,'#41474e',H=>{c.fillStyle='#27424b';c.fillRect(0,H-1.35*M,w,1.35*M);c.fillStyle='rgba(10,14,18,.30)';for(let x=0;x<w;x+=M*.6)c.fillRect(x,0,1.5,H);for(let y=H;y>0;y-=M*.3)c.fillRect(0,y,w,1.5);for(let i=0;i<26;i++){c.fillStyle='rgba(12,14,16,.12)';c.fillRect(Math.random()*w,0,4+Math.random()*16,H*(.3+Math.random()*.6))}
    for(let x=-20;x<w;x+=28){c.fillStyle='#d9a520';c.beginPath();c.moveTo(x,H-1.30*M);c.lineTo(x+14,H-1.30*M);c.lineTo(x+6,H-1.08*M);c.lineTo(x-8,H-1.08*M);c.fill()}L_.forEach(x=>pool(x,6,170,.62,1.15));[4.4,13.2].forEach(x=>{c.fillStyle='#1f7a4c';c.fillRect(x*M-14,H-2.35*M,28,20);c.fillStyle='#eafff2';c.fillRect(x*M-2,H-2.35*M+4,4,12);c.fillRect(x*M-6,H-2.35*M+8,12,4)})});
   part(220,316,'#2c3036',H=>{c.fillStyle='rgba(8,10,12,.35)';for(let x=0;x<w;x+=M*2.2)c.fillRect(x,0,3,H);[.24,.76].forEach(q=>L_.forEach(x=>{pool(x,H*q,130,.5,.8);c.fillStyle='#fff4d8';c.fillRect(x-.8*M,H*q-6,1.6*M,12)}));c.fillStyle='#4b525b';c.fillRect(0,H/2-7,w,14)});
   part(542,316,'#26292e',H=>{for(let i=0;i<900;i++){c.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},.05)`;c.fillRect(Math.random()*w,Math.random()*H,3,3)}[.27,.73].forEach(q=>{c.fillStyle='rgba(8,9,11,.25)';c.fillRect(0,H*q-34,w,18);c.fillRect(0,H*q+16,w,18)});L_.forEach(x=>pool(x,H/2,200,.42,.8));c.fillStyle='#d8b13a';for(let x=20;x<w;x+=M*2.4)c.fillRect(x,H/2-3,M*1.2,6);c.fillStyle='rgba(230,232,236,.8)';[10,H-15].forEach(y=>c.fillRect(0,y,w,5))})}),fog:false,side:THREE.DoubleSide});
 {const P=[],U=[],V=[],q=(a,b,c,d,u0,u1,v0,v1)=>{for(const [p,u,v] of [[a,u0,v0],[b,u1,v0],[c,u1,v1],[a,u0,v0],[c,u1,v1],[d,u0,v1]]){P.push(...p);U.push(u,v)}},A=y=>1-y/860,z0=-14.8,z1=-8;[-1,1].forEach(s_=>{const X=s_*54.9,E=s_*76.9;[z0,z1].forEach(z=>q([X,-.04,z],[E,-.04,z],[E,4.6,z],[X,4.6,z],0,1,A(213),A(1)));q([X,4.6,z0],[E,4.6,z0],[E,4.6,z1],[X,4.6,z1],0,1,A(221),A(535));/* and the ceiling under the building in front of it */q([s_*49.02,4.585,z0],[X,4.585,z0],[X,4.585,z1],[s_*49.02,4.585,z1],.733,1,A(221),A(535));q([X,-.028,z0],[E,-.028,z0],[E,-.028,z1],[X,-.028,z1],0,1,A(543),A(857));[[59,.16],[63,.24],[67,.34],[71,.46],[74.4,.62],[76.8,1]].forEach(([x,a])=>V.push([s_*x,a]))});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));const m=new THREE.Mesh(g,tun);m.userData.live=1;scene.add(m);
  V.forEach(([x,a],i)=>{const v=new THREE.Mesh(new THREE.PlaneGeometry(6.8,4.64),new THREE.MeshBasicMaterial({color:0x06070a,transparent:a<1,opacity:a,depthWrite:a==1,fog:false,side:THREE.DoubleSide}));v.position.set(x,2.28,-11.4);v.rotation.y=Math.PI/2;v.renderOrder=3;v.userData.live=1;scene.add(v)})}
 [-1,1].forEach(sg=>occ(()=>{const x=sg*52;box(x,6,-5.25,6,12,5.5,gm,scene,false);box(x,6,-17.6,6,12,5.6,gm,scene,false);box(x,8.3,-11.4,6,7.4,6.8,gm,scene,false);
  {const col='#aab3bd',g=new THREE.Group();g.position.set(x-sg*3,0,-11.4);g.rotation.y=-sg*Math.PI/2;scene.add(g);const R=relief(0,0,1);   /* ledges, ribs and window hoods facing the street */
   for(let y=4.9;y<12;y+=1.5){R(0,y,.12,12.4,.14,.24,col);[-5.6,-4.4,-3.2,-2,-.8,.4,1.6,2.8,4,5.2].forEach(q=>R(q+.2,y-.34,.1,.86,.06,.2,'#d5dbe2'))}[-6.1,-3.6,3.6,6.1].forEach(q=>R(q,Math.abs(q)<4?6:6,.16,.36,12,.32,'#8e98a4'));R(0,4.72,.3,7.2,.3,.6,'#6b7280');R(0,12,.22,12.8,.3,.44,'#6b7280');R.done(g)}
  [[-8,-1],[-14.8,1]].forEach(([z,f])=>{const R=relief(x,z,f);for(let j=0;j<2;j++)for(let r=0;r<4;r++){const y=12-j*6-(36+r*55)/320*6;if(y>4.4)continue;for(let i=0;i<4;i++){const q=(39+i*59)/256*6-3;R(q,y-.38,.07,1.12,.07,.14,'#d5dbe2');R(q,y+.37,.05,1.08,.06,.10,'#7f8994');[-1,1].forEach(e=>R(q+e*.52,y,.04,.06,.74,.08,'#8e98a4'));R(q,y,.02,.04,.68,.04,'#8e98a4')}}
   [-2.9,-1.48,0,1.48,2.9].forEach(q=>R(q,2.3,.08,.16,4.6,.16,'#8e98a4'));R(0,.14,.1,6,.28,.2,'#5f6873');R(0,1.42,.09,6,.12,.18,'#aab3bd');R.done().castShadow=false});
  [[-2.5,4.5],[-24.25,-20.4]].forEach(([a,b])=>{const H=9.4;const g=new THREE.Group();g.position.set(sg*48.9,0,(a+b)/2);g.rotation.y=-sg*Math.PI/2;scene.add(g);const R=relief(0,0,1),L=b-a,o={base:'#b9ad9c',trim:'#6d5f4e',shopCol:'#8a4a3a',iron:'#2f3b45'};R(0,H/2,-2.8,L,H,5.6,'#9c9286',{back:1});   /* the building behind the outer wall of the soi */
   [4.9,7.4].forEach((y,k)=>{const n=Math.max(1,Math.round(L/2.4));for(let i=0;i<n;i++){const q=-L/2+(i+.5)*L/n;R(q,y,.012,1.1,1.05,.02,(i+k)%3?'#33475a':'#e9cf8f');windowKit(R,q,y,1.1,1.05,k?3:2,o)}});[3.72,6.2,8.9].forEach(y=>R(0,y,.09,L,.16,.18,'#8d8172'));R(0,9.44,.14,L+.1,.14,.34,'#7a7062');[-1,1].forEach(e=>R(e*(L/2-.14),6.6,.07,.26,5.6,.14,'#a39785'));R.done(g)});
  sign(x-sg*3.02,5.1,-11.4,5.2,.8,-sg*Math.PI/2,text('#1f2937','#facc15',sg<0?'← ตัวเมือง':'ทางด่วน →',80))}))}
/* เมืองไกลๆ (ตึกสูงเป็นฉากหลัง) */
{const wt=tex(64,128,(c,w,h)=>{c.fillStyle='#7d8a99';c.fillRect(0,0,w,h);for(let y=4;y<h;y+=10)for(let x=4;x<w;x+=10){c.fillStyle=Math.random()<.2?'#f6e3a8':'#4f5f72';c.fillRect(x,y,6,6)}});wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
 const tower=(x,z,w,h)=>occ(()=>{const t=wt.clone(),far=z<-100;t.needsUpdate=true;t.repeat.set(w/(far?6:3),h/(far?13:6));box(x,h/2,z,w,h,w,mt(0xffffff,{map:t,roughness:.6,metalness:.2}),scene,false)});
 for(let i=0;i<12;i++)tower(-62+i*13+RR(-3,3),-112-RR(0,10),RR(9,14),RR(24,54));   /* behind the park, soft in the haze */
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
const cloudMat=new THREE.MeshBasicMaterial({map:cloudTex,fog:false,depthWrite:false,transparent:true,opacity:.95});
const clouds=[...Array(18)].map((_,i)=>{const a=i<11?RR(.3,2.8):Math.random()*6.28,r=RR(45,85),k=RR(14,30);return{x:Math.cos(a)*r*1.3,y:RR(16,34),z:Math.sin(a)*r,w:k/2,h:k*.225,v:RR(.4,1.1)}});
const cloudG=new THREE.BufferGeometry();{const U=[],I=[];clouds.forEach((_,i)=>{U.push(0,0,1,0,1,1,0,1);I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});cloudG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18*12),3).setUsage(THREE.DynamicDrawUsage));cloudG.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));cloudG.setIndex(I)}
const cloudM=new THREE.Mesh(cloudG,cloudMat);cloudM.frustumCulled=false;cloudM.renderOrder=-1;cloudM.userData.live=cloudM.userData.keep=cloudM.userData.clouds=1;cloudG.boundingBox=new THREE.Box3(new THREE.Vector3(-150,8,-150),new THREE.Vector3(150,60,150));scene.add(cloudM);
function faceClouds(cam){const p=cloudG.attributes.position,A=p.array,e=cam.matrixWorld.elements;let k=0;for(const c of clouds)for(const [a,b] of [[-c.w,-c.h],[c.w,-c.h],[c.w,c.h],[-c.w,c.h]]){A[k++]=c.x+e[0]*a+e[4]*b;A[k++]=c.y+e[1]*a+e[5]*b;A[k++]=c.z+e[2]*a+e[6]*b}p.needsUpdate=true}
function skyUpdate(h,dayF,dusk){const top=skyMat.uniforms.top.value,bot=skyMat.uniforms.bot.value;
 skyDome.position.set(camera.position.x,0,camera.position.z);top.setHex(0x1b2f63).lerp(new THREE.Color(0x3d8ad8),dayF);bot.setHex(0x43598f).lerp(new THREE.Color(0xcfe6f7),dayF).lerp(new THREE.Color(0xf4a268),Math.min(.85,dusk));
 const a=(h-6)/12*Math.PI,sv=new THREE.Vector3(Math.cos(a)*-62,Math.sin(a)*30+4,62);sunSp.position.copy(sv);sunSp.visible=sv.y>-4;sunSp.material.color.setRGB(1,1-.25*dusk,1-.5*dusk);
 {const q=((h+6)%24-6)/12*Math.PI;sun.position.copy(dayF<.35?new THREE.Vector3(Math.cos(q)*-40,Math.max(26,Math.sin(q)*60),50):sv).normalize().multiplyScalar(14)}if(sun.position.y<2)sun.position.y=2;
 {let fp=null,vw='inside';try{fp=pov&&pov.p&&pov.p.f.g.position;vw=view}catch(e){}   /* shadow area follows the player, so every shop gets shadows */
  SF.set(fp?Math.round(fp.x*2)/2:0,0,fp?Math.round(fp.z*2)/2:(vw=='outside'?-6:-1));sun.position.add(SF);sun.target.position.copy(SF);sun.target.updateMatrixWorld()}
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
/* a crown lump: a dark core plus ~90 small leaf sprays standing on it. Every spray is lit as if it were part of the round lump, so it reads as soft foliage */
const TRK=1.42,leafGeo=seed=>{let q=seed;const rnd=()=>(q=(q*16807)%2147483647)/2147483647,P=[],N=[],C=[],U=[],core=new THREE.IcosahedronGeometry(.8,1),cp=core.attributes.position,n=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let i=0;i<cp.count;i++){n.fromBufferAttribute(cp,i);P.push(n.x,n.y,n.z);n.normalize();N.push(n.x,n.y,n.z);C.push(.12,.26,.07);U.push(.5,.5)}
 const lump=N_=>{for(let i=0;i<N_;i++){const y=1-2*(i+.5)/N_*.92,r=Math.sqrt(Math.max(0,1-y*y)),t=i*2.39996+rnd()*.5;n.set(Math.cos(t)*r,y,Math.sin(t)*r);const R=.8+rnd()*.22,sz=.30+rnd()*.16;
   a.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(n).normalize();b.crossVectors(n,a).addScaledVector(n,.25+rnd()*.5).normalize();c.copy(n).multiplyScalar(R);
   const k=.5+.5*n.y,v=.82+rnd()*.3,col=[(.20+.36*k)*v,(.40+.36*k)*v,(.09+.09*k)*v];
   [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,-1,0,0],[1,1,1,1],[-1,1,0,1]].forEach(([u,w,uu,vv])=>{P.push(c.x+(a.x*u+b.x*w)*sz,c.y+(a.y*u+b.y*w)*sz,c.z+(a.z*u+b.z*w)*sz);N.push(n.x*.8,n.y*.8+.2,n.z*.8);C.push(...col);U.push(uu,vv)})}};lump(70);
 const g=new THREE.BufferGeometry();[['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]].forEach(([k,v,s])=>g.setAttribute(k,new THREE.Float32BufferAttribute(v,s)));return g},
 leafGeos=[7,91,533].map(leafGeo),
 sprayTex=tex(128,128,(c)=>{c.translate(64,64);for(let i=0;i<15;i++){const an=i*2.4,r=i<5?16:40,x=Math.cos(an)*r,y=Math.sin(an)*r;c.save();c.translate(x,y);c.rotate(an+.5);c.fillStyle=['#ffffff','#e6e6e6','#cfcfcf'][i%3];c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(0,-15,22,0);c.quadraticCurveTo(0,15,-20,0);c.fill();c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1.5;c.beginPath();c.moveTo(-18,0);c.lineTo(20,0);c.stroke();c.restore()}c.setTransform(1,0,0,1,0,0);c.clearRect(62,62,4,4);c.fillStyle='#fff';c.fillRect(58,58,12,12)}),
 leafM=[0xffffff,0xf4ffe2,0xeaf7cf].map(k=>new THREE.Color(k)),shadeM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),   /* shadeM: only throws a shadow; draw() takes it away when shadows are off */
 leafSway=s=>{s.uniforms.swT=SWAY.t;s.uniforms.swG=SWAY.g;s.vertexShader='attribute vec4 pad;uniform float swT,swG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 q=transformed-pad.xyz;float a=sin(swT*2.1+pad.w)*.06*swG,b=cos(swT*1.7+pad.w*1.3)*.048*swG;transformed+=vec3(-q.y*a,q.x*a-q.z*b+.01*sin(swT*2.4+pad.w),q.y*b);}')};
const fallLeafGeo=new THREE.CircleGeometry(.07,7).scale(.62,1.2,1);
function tree(x,z,s=1){const g=new THREE.Group(),bark=new THREE.MeshStandardMaterial({map:barkTex,color:0xb08a6a,roughness:.95}),sway=new THREE.Group();g.add(sway);
 /* ลำต้น: lathe โคนบาน แล้วบิดเกลียวตามความสูง */
 const prof=[[.42,0],[.3,.12],[.22,.4],[.19,.9],[.18,1.5],[.2,2.0],[.26,2.35],[.2,2.5]]  .map(([r,y])=>new THREE.Vector2(r*s,y*s*TRK));
 const tg=new THREE.LatheGeometry(prof,14),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const y=tp.getY(i),tw=y/s*.62,xx=tp.getX(i),zz=tp.getZ(i),bend=Math.sin(y/s*1.1)*.12*s;tp.setXYZ(i,xx*Math.cos(tw)-zz*Math.sin(tw)+bend,y,xx*Math.sin(tw)+zz*Math.cos(tw))}tg.computeVertexNormals();
 const trunk=new THREE.Mesh(tg,bark);trunk.castShadow=true;sway.add(trunk);
 const rb=Math.min(.78*s,.62);   /* base ring kept inside the 3 m pavement so stones/roots never reach the road */
 for(let i=0;i<5;i++){const a=i*1.26+Math.random()*.4,r=new THREE.Mesh(new THREE.ConeGeometry(.11*s,.6*Math.min(s,1),7),bark);r.position.set(Math.cos(a)*.3*Math.min(s,1),.1*s,Math.sin(a)*.34*s);r.rotation.set(Math.sin(a)*1.25,0,-Math.cos(a)*1.25);sway.add(r)}
 const crown=new THREE.Group();crown.position.y=2.45*s*TRK;sway.add(crown);const pads=[],shade=[];
 const layout=[[0,.95,0,1.05],[.95,.35,.2,.78],[-.9,.4,-.25,.8],[.15,.3,.95,.72],[-.25,.25,-.95,.74],[.62,.85,-.55,.62],[-.6,.9,.55,.6]];
 layout.forEach(([px,py,pz,r],i)=>{const sc=r*s,
   dv=new THREE.Vector3(px,py+.25,pz).multiplyScalar(s),len=dv.length(),br=new THREE.Mesh(new THREE.CylinderGeometry(.045*s,.1*s,len,6),bark);br.position.set(dv.x/2,dv.y/2-.25*s,dv.z/2);br.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.clone().normalize());br.castShadow=true;if(i)crown.add(br);
   const tone=PICK(leafM),pg=leafGeos[i%3].clone().scale(sc*1.12,sc*.86,sc*1.12).rotateY(Math.random()*6).translate(px*s,py*s,pz*s),ph=Math.random()*6,pc=pg.attributes.color,at=new Float32Array(pc.count*4);
   for(let k=0;k<pc.count;k++){pc.setXYZ(k,pc.getX(k)*tone.r,pc.getY(k)*tone.g,pc.getZ(k)*tone.b);at.set([px*s,py*s,pz*s,ph],k*4)}pg.setAttribute('pad',new THREE.BufferAttribute(at,4));pads.push(pg);
   if(i<4)shade.push(new THREE.IcosahedronGeometry(1,1).scale(sc,sc*.7,sc).translate(px*s,py*s,pz*s))});   /* plain lumps throw the shadow, not every leaf */
 {const L=fuse(pads),n=L.attributes.position.count;[['color',3],['pad',4]].forEach(([k,z])=>{const a=new Float32Array(n*z);let o=0;pads.forEach(g=>{a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length});L.setAttribute(k,new THREE.BufferAttribute(a,z))});
  const lm=new THREE.MeshStandardMaterial({vertexColors:true,map:sprayTex,alphaTest:.45,roughness:.75});lm.onBeforeCompile=leafSway;crown.add(new THREE.Mesh(L,lm));const sh=new THREE.Mesh(fuse(shade),shadeM);sh.castShadow=true;sh.userData.live=1;crown.add(sh)}
 /* ฐานหิน + หญ้า */
 const grass=new THREE.Mesh(new THREE.CircleGeometry(rb-.06,20),mt(0x6dbb3c,{roughness:1}));grass.rotation.x=-Math.PI/2;grass.position.y=.05;g.add(grass);
 const stoneM=mt(0xa8a39a,{roughness:.9});for(let i=0;i<11;i++){const a=i/11*Math.PI*2,st=new THREE.Mesh(new THREE.DodecahedronGeometry(.13*s*(0.8+Math.random()*.5),0),stoneM);st.position.set(Math.cos(a)*rb,.05,Math.sin(a)*rb);st.scale.y=.55;st.rotation.set(Math.random(),Math.random()*3,0);st.castShadow=true;g.add(st)}
 for(let i=0;i<7;i++){const a=Math.random()*6.28,r=.3+Math.random()*.35,t=new THREE.Mesh(new THREE.ConeGeometry(.04*s,.22*s,4),mt(0x7fd14a));t.position.set(Math.cos(a)*r*rb/.78,.13*s,Math.sin(a)*r*rb/.78);g.add(t)}
 /* ใบไม้ร่วง */
 const leaves=[];for(let i=0;i<4;i++){const lm=new THREE.Mesh(fallLeafGeo,new THREE.MeshStandardMaterial({color:PICK([0x8bc34a,0xc0ca33,0xffb74d]),side:THREE.DoubleSide,roughness:.9}));lm.visible=false;g.add(lm);leaves.push({m:lm,t:-Math.random()*8})}
 add(g,x,0,z);trees.push({crown,sway,leaves,s,ph:Math.random()*6});return g}
[[14,-7.25,1],[-18.75,-7.25,1.15],[19.6,-7.25,1.1],[-24,-16.6,1.2],[-19,-16.6,1],[22,-16.6,1.1],[28,-16.6,1.2],[-36,-7.25,1.1],[36,-7.25,1],[-44.5,-7.25,1.2],[44.5,-7.25,1.05],[-30,-16.6,1.1],[34.5,-16.6,1.2],[-41.5,-16.6,1],[44,-16.6,1.15]].forEach(([x,z,s])=>{SOB.push([x,z,.3*s]);distC(()=>occ(()=>tree(x,z,s)))});
/* --- เสาไฟฟ้า + สายไฟ --- */
const conc=mt(0xb9b4aa,{roughness:.95}),wireM=mt(0x15161a,{roughness:.8});
const poles=new THREE.Group();scene.add(poles);   /* one group: perf.js joins them all into one mesh */
function pole(x,z){const p=new THREE.Mesh(new THREE.CylinderGeometry(.11,.17,9,8),conc);p.castShadow=true;add(p,x,4.5,z,poles);
 [7.9,7.2].forEach(y=>box(x,y,z,.12,.12,1.7,conc,poles));
 /* everything a street pole collects: insulators, braces, straps, a coil of spare cable, a joint box, hazard bands, its number, handbills */
 const o=z<-11?1:-1,ry=o>0?0:Math.PI,add_=(g,c,X=0,Y=0,Z=0)=>{const m=new THREE.Mesh(g,typeof c=='number'?POLEC[c]||(POLEC[c]=mt(c,{roughness:.8})):c);add(m,x+X,Y,z+Z,poles);return m},R=y=>.17-.06*y/9+.004,ring=(y,h,c)=>add_(new THREE.CylinderGeometry(R(y+h/2)+.002,R(y-h/2)+.002,h,8,1,true),c,0,y);
 [7.9,7.2].forEach(y=>[-.75,-.25,.25,.75].forEach(dz=>{add_(new THREE.CylinderGeometry(.035,.045,.10,8),0xe9e6dc,0,y+.11,dz);add_(new THREE.CylinderGeometry(.052,.052,.022,10),0xd9d4c6,0,y+.10,dz)}));
 [-1,1].forEach(q=>{const b=add_(new THREE.BoxGeometry(.03,.62,.03),0x8d949c,.07,6.98,q*.24);b.rotation.x=q*.86});
 [2.35,4.75,5.25,6.55].forEach(y=>ring(y,.045,0x7f868e));for(let i=0;i<4;i++)ring(.62+i*.15,.15,i%2?0x24262b:0xe3b23a);
 {const n=add_(new THREE.BoxGeometry(.13,.2,.012),0xf2efe4,0,2.05,-o*R(2.05));[0,1,2].forEach(i=>add_(new THREE.BoxGeometry(.075,.03,.004),0x2a2d33,0,2.105-i*.052,-o*(R(2.05)+.008)))}
 if(((x*10|0)&1)==0||Math.abs(x)>30){[0,1,2,3].forEach(i=>{const c=add_(new THREE.TorusGeometry(.20+.012*i,.012,4,12),0x1b1c20,.15+i*.016,5.62-i*.02,0);c.rotation.y=Math.PI/2;c.rotation.x=.06*i});add_(new THREE.BoxGeometry(.13,.42,.2),0x3a3f46,-.19,5.5,0);add_(new THREE.CylinderGeometry(.018,.018,3.0,6),0x55595f,-.15,3.9,.05)}
 HB.push([x,z,o])}
/* handbills on the poles: four of our own on one picture */
const POLEC={},HB=[];function handbills(){const m=mt(0xffffff,{roughness:.95,map:tex(512,160,(c,W,H)=>{[['#f4e9c9','#7a3a24','บ้านเช่า','ใกล้ตลาด เงียบสงบ'],['#dce9f2','#1f4f7a','ติวคณิต','ป.4 – ม.3 เสาร์อาทิตย์'],['#f6dcdc','#a02a34','หมาหาย','ชื่อโบ้ สีน้ำตาล ใจดี'],['#e2efd9','#2f6a3a','ล้างแอร์','งานสะอาด ตรงเวลา']].forEach(([b,k,t,u],i)=>{const X=i*128;c.fillStyle=b;c.fillRect(X,0,128,H);c.strokeStyle=k;c.lineWidth=5;c.strokeRect(X+6,6,116,H-12);c.fillStyle=k;c.textAlign='center';c.font=`bold 27px ${World.FT}`;c.fillText(t,X+64,44);if(i==2){c.beginPath();c.ellipse(X+64,84,24,20,0,0,7);c.fill();[-1,1].forEach(q=>{c.beginPath();c.ellipse(X+64+q*22,80,8,16,q*.5,0,7);c.fill()});c.fillStyle=b;[-9,9].forEach(q=>{c.beginPath();c.arc(X+64+q,80,3.5,0,7);c.fill()})}else{c.fillRect(X+24,62,80,4);c.fillRect(X+24,74,64,4);c.fillRect(X+24,86,72,4)}c.fillStyle=k;let z=14;do{c.font=`${z}px ${World.FT}`;z--}while(c.measureText(u).width>108&&z>8);c.fillText(u,X+64,124);c.fillStyle='rgba(0,0,0,.35)';for(let j=0;j<8;j++)c.fillRect(X+12+j*13.5,136,1.5,18)})})});
 HB.forEach(([x,z,o],n)=>[0,1].forEach(k=>{if((n+k)%3==2)return;const i=(n*3+k)%4,g=new THREE.PlaneGeometry(.21,.27),u=g.attributes.uv;for(let v=0;v<4;v++)u.setX(v,(i+u.getX(v))/4);const a=(o>0?Math.PI:0)+(k?.5:-.5),y=1.52+k*.16,r=.172;const p=new THREE.Mesh(g,m);p.rotation.y=a;p.rotation.z=(n%3-1)*.05;add(p,x+Math.sin(a)*r,y,z+Math.cos(a)*r,poles)}))}
function wire(a,b,sag){const m=a.clone().lerp(b,.5);m.y-=sag;const cv=new THREE.QuadraticBezierCurve3(a,m,b);const t=new THREE.Mesh(new THREE.TubeGeometry(cv,24,.018,4,false),wireM);scene.add(t)}
const PX=[-38.7,-30.1,-18.2,18.2,30.1,38.7],PF=[-44.4,-32.4,-18,-6,12,24,38.4,46],near=-8.35,far=-15.6;
PX.forEach(x=>{pole(x,near);SOB.push([x,near,.2])});PF.forEach(x=>{pole(x,far);SOB.push([x,far,.2])});handbills();
{const top=(x,z,dz,y=8.0)=>new THREE.Vector3(x,y,z+dz);
 for(let i=0;i<PX.length-1;i++)[-.75,-.25,.25,.75].forEach((dz,k)=>wire(top(PX[i],near,dz),top(PX[i+1],near,dz),.35+k*.12+(PX[i+1]-PX[i])*.02));
 PF.forEach((x,i,a)=>{if(i<a.length-1)[-.5,.5].forEach(dz=>wire(top(x,far,dz),top(a[i+1],far,dz),.5))});
 /* สายเข้าบ้าน: จากเสาที่ใกล้ที่สุดไปมิเตอร์ของแต่ละตึก */
 const drop=(H,poles,pz,dz,fz)=>Object.keys(H).forEach(k=>{const x=+k,px=poles.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);if(Math.abs(px-x)>13)return;
  const o=Math.sign(fz-pz),e=new THREE.Vector3(x+(px>x?1:-1)*2.86,Math.min(H[k]-.7,6.4),fz-o*.34);box(e.x,e.y,fz-o*.17,.05,.05,.36,PIPE,scene,false);box(e.x,e.y+.05,e.z,.07,.12,.07,0xe8e8e8,scene,false);box(e.x,e.y-.3,fz-o*.12,.2,.34,.16,METER,scene,false);wire(top(px,pz,dz,7.2),e,.5+Math.abs(px-x)*.04)});   /* bracket, insulator and a small junction box */
 drop(sideH,PX,near,.75,-5.02);drop(oppH,PF,far,-.5,-17.97);
 wire(top(-18.2,near,.75,7.2),top(-6,far,-.75,7.2),.6);wire(top(18.2,near,.75,7.2),top(12,far,-.75,7.2),.6);
 /* สายพันกันเป็นขด + หม้อแปลง */
 for(let k=0;k<6;k++)wire(top(-18.2,near,RR(-.6,.6),RR(6.6,7.4)),top(18.2,near,RR(-.6,.6),RR(6.6,7.4)),RR(.8,1.6));
 const tf=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.9,12),mt(0x7d838c,{roughness:.6}));tf.position.set(18.2,6.4,near+.4);scene.add(tf);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,f=box(18.2+Math.cos(a)*.38,6.38,near+.4+Math.sin(a)*.38,.09,.62,.02,0x6b7179,scene,false);f.rotation.y=-a}[-.18,0,.18].forEach(d=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.03,.045,.2,8),mt(0x7a3b2a,{roughness:.4}));b.position.set(18.2+d,6.94,near+.4);scene.add(b)});box(18.2,5.9,near+.22,.9,.06,.8,0x8d949c,scene,false)}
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
{const FT='"Sign Itim","Sign Mitr",sans-serif',chalk=tex(384,560,(c,w,h)=>{c.fillStyle='#263029';c.fillRect(0,0,w,h);for(let i=0;i<70;i++){c.fillStyle=`rgba(236,240,230,${.01+Math.random()*.025})`;c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*90,8+Math.random()*22,Math.random()*.6-.3,0,7);c.fill()}
  const T_=(t,x,y,z,k,al='left')=>{c.font=`${z}px ${FT}`;c.textAlign=al;c.fillStyle=k;c.globalAlpha=.94;c.fillText(t,x,y);c.globalAlpha=1};c.lineCap=c.lineJoin='round';c.textBaseline='middle';
  T_('โปรวันนี้',w/2,70,76,'#ffdf6b','center');c.strokeStyle='#ffdf6b';c.lineWidth=5;c.beginPath();c.moveTo(74,122);c.quadraticCurveTo(w/2,110,w-74,124);c.stroke();
  /* four small drawings in chalk */const ic=[()=>{c.strokeRect(-19,-15,38,25);c.moveTo(0,10);c.lineTo(0,18);c.moveTo(-11,18);c.lineTo(11,18)},()=>{c.arc(0,0,18,0,7);c.moveTo(-8,9);c.lineTo(9,-9);c.moveTo(-4,-7);c.arc(-7,-7,3,0,7);c.moveTo(10,7);c.arc(7,7,3,0,7)},()=>{c.moveTo(-14,-9);c.lineTo(14,-9);c.quadraticCurveTo(24,4,18,13);c.lineTo(9,5);c.lineTo(-9,5);c.lineTo(-18,13);c.quadraticCurveTo(-24,4,-14,-9);c.moveTo(-11,-3);c.lineTo(-4,-3);c.moveTo(-7.5,-6);c.lineTo(-7.5,1);c.moveTo(9,-2);c.arc(7,-2,2,0,7)},()=>{c.moveTo(-15,15);c.lineTo(3,-3);c.moveTo(16,-10);c.arc(9,-9,9,.1,4.4)}];
  [['ประกอบฟรี ไม่มีค่าแรง','#8fd3ff'],['ลด 10% ครบ 30,000','#ffb3a7'],['ลองเล่นเกมในร้านได้','#b6f0a8'],['ตรวจเช็กเครื่องฟรี','#ffd9a0']].forEach(([t,k],i)=>{const y=172+i*72;c.save();c.translate(44,y);c.strokeStyle=k;c.lineWidth=4;c.beginPath();ic[i]();c.stroke();c.restore();T_(t,82,y,32,'#f2efe4')});
  c.strokeStyle='rgba(242,239,228,.45)';c.lineWidth=3;c.setLineDash([9,9]);c.beginPath();c.moveTo(36,452);c.lineTo(w-36,452);c.stroke();c.setLineDash([]);T_('.COM  เชิญข้างในครับ',w/2,502,34,'#ffdf6b','center')});
 const af=Props.aBoard(mt(0xffffff,{map:chalk,roughness:.95}));af.position.set(-4.4,0,-5.68);af.rotation.y=.12;scene.add(af)}
/* a thin sheet with writing that people pass on both sides: its back gets the picture turned round, so the words are never reversed.
   The back shares the front's points, so a waving flag waves on both sides */
const twoFaced=m=>{const g=m.geometry,b=new THREE.BufferGeometry(),n=g.attributes.normal.clone(),u=g.attributes.uv.clone(),ix=[...g.index.array];for(let i=0;i<n.array.length;i++)n.array[i]*=-1;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];
 b.setAttribute('position',g.attributes.position);b.setAttribute('normal',n);b.setAttribute('uv',u);b.setIndex(ix);m.material.side=THREE.FrontSide;m.add(new THREE.Mesh(b,m.material));return m};
const flags=[];
[[-5.6,-5.55,'#dc2626','โปร!'],[5.6,-5.55,'#f59e0b','SALE']].forEach(([x,z,col,t])=>{const g=new THREE.Group();box(0,1.35,0,.04,2.7,.04,0x9aa0a8,g,false);
 const ft=tex(96,320,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(0,0,14,h);c.fillStyle='#fff';c.font=`bold 44px ${World.FT}`;c.textAlign='center';[...t].forEach((ch,i)=>c.fillText(ch,w/2,70+i*58))});
 const geo=new THREE.PlaneGeometry(.5,1.9,6,1);const f=new THREE.Mesh(geo,mt(0xffffff,{map:ft,roughness:.8}));f.position.set(.27,1.65,0);f.rotation.y=Math.PI;g.add(twoFaced(f));
 g.position.set(x,0,z);scene.add(g);flags.push({geo,base:Float32Array.from(geo.attributes.position.array),ph:Math.random()*6})});
/* balloons are tied to a sandbag on the pavement (outside, under the awning edge) so they no longer float against the awning/window */
const balloons=[];[[-2.55,-5.95],[2.55,-5.95]].forEach(([x,z])=>{const bag=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.2,12),mt(0x6b5b4b,{roughness:.95}));bag.position.set(x,.1,z);bag.castShadow=true;scene.add(bag);
 [0xff4d6d,0xffd166,0x4fd1c5].forEach((col,i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),mt(col,{roughness:.3,metalness:.1}));b.scale.y=1.18;const y=1.08+i*.16,bx=x+(i-1)*.22;   /* below the window signs */b.position.set(bx,y,z);scene.add(b);
  const a=new THREE.Vector3(x,.2,z),e=new THREE.Vector3(bx,y-.2,z),d=e.clone().sub(a),st=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,d.length(),4),mt(0xffffff));st.position.copy(a).addScaledVector(d,.5);st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());scene.add(st);balloons.push({b,y,ph:Math.random()*6})})});
/* --- สัตว์: หมา แมว นกพิราบ ฝูงนก --- */
/* models: beasts.js */
const animals=[];
function walker(o,kind,y0,z,speed){o.g.position.set(RR(-14,14),0,z);scene.add(o.g);animals.push({o,kind,z,dir:Math.random()<.5?1:-1,speed,t:Math.random()*5,state:'walk',timer:RR(4,9),ph:0});}
walker(Beasts.dog(0xc07f3c,0xf6e3c4),'dog',0,-7.05,1.1);walker(Beasts.dog(0x2c2826,0xe9dfd2,{flop:1}),'dog',0,-6.85,.9);
walker(Beasts.cat(0xe08a3a),'cat',0,-6.05,.45);
const pigeons=[...Array(5)].map((_,i)=>{const o=Beasts.bird('pigeon',.95,PICK([0x7d8592,0x99a2b0,0x6b7280]));o.g.position.set(RR(3,8),.082,RR(-7.4,-6.4));o.g.rotation.y=Math.random()*6;scene.add(o.g);return{o,state:'peck',t:Math.random()*3,home:o.g.position.clone(),v:new THREE.Vector3()}});
const flock=[...Array(7)].map((_,i)=>{const o=Beasts.bird('crow',1.7);o.flap(0);scene.add(o.g);return{o,off:new THREE.Vector3(-Math.abs(i-3)*1.2,RR(-.3,.3),(i-3)*1.1),ph:Math.random()*6}});
let flockX=-70,flockWait=4;
function envTick(dt,T){
 for(const c of clouds){c.x+=c.v*dt;if(c.x>90)c.x=-90}
 /* ลม: ลำต้นโยกเบา ๆ พุ่มใบแต่ละแผ่นไหวคนละจังหวะ + ลมกระโชกเป็นช่วง ๆ ใบไม้ร่วงหมุนลงพื้น */
 const gust=.6+.4*Math.max(0,Math.sin(T*.23))*Math.sin(T*1.7);
 for(const t of trees){const w=Math.sin(T*.9+t.ph)*gust;t.sway.rotation.z=w*.025;t.sway.rotation.x=Math.cos(T*.7+t.ph)*.015*gust;
  if(t.leaves)t.leaves.forEach(l=>{l.t+=dt;if(l.t<0)return;const m=l.m;if(!m.visible){m.visible=true;const a=Math.random()*6.28,r=Math.random()*1.1*t.s;m.position.set(Math.cos(a)*r,3.7*t.s,Math.sin(a)*r);l.vx=(Math.random()-.3)*.6}
   m.position.y-=dt*.55;m.position.x+=Math.sin(l.t*3+t.ph)*dt*.5+l.vx*dt*gust;m.rotation.set(l.t*2.3,l.t*1.7,Math.sin(l.t*4)*.8);const c=camera.position,q=m.parent.position;if(m.position.y<.06||Math.hypot(q.x+m.position.x-c.x,m.position.y-c.y,q.z+m.position.z-c.z)<1.2){m.visible=false;l.t=-(3+Math.random()*9)}})}
 for(const f of flags){const p=f.geo.attributes.position,b=f.base;for(let k=0;k<p.count;k++){const x=b[k*3],y=b[k*3+1];p.setZ(k,Math.sin(T*4+f.ph+x*9+y*1.5)*.05*(x+.25)*2)}p.needsUpdate=true}
 for(const w of SWING)w.o.rotation[w.ax]=(Math.sin(T*w.f+w.ph)+.4*Math.sin(T*w.f*2.3+w.ph*2))*w.a*gust;SWAY.t.value=T;SWAY.g.value=gust;   /* hanging signs and awning fringes in the wind */
 CLIP.draw(T);
 for(const bl of balloons){bl.b.position.y=bl.y+Math.sin(T*1.3+bl.ph)*.025;bl.b.rotation.z=Math.sin(T*.9+bl.ph)*.15}
 for(const a of animals){const g=a.o.g;a.t+=dt;a.timer-=dt;
  if(a.timer<=0){if(a.state=='walk'){a.state=Math.random()<.5?'sit':'sniff';a.timer=RR(2,5)}else{a.state='walk';a.timer=RR(5,11);if(Math.random()<.35)a.dir*=-1}}
  const lim=a.kind=='cat'?7.5:22;if(g.position.x>lim)a.dir=-1;if(g.position.x<-lim)a.dir=1;
  const walking=a.state=='walk',sp=walking?a.speed:0;{   /* pets walk round things, or turn back when there is no way past */
   const ax=g.position.x+a.dir*.4,far=a.z<-11,z=g.position.z,inside=Nav.solid(g.position.x,z);
   if(walking&&Nav.solid(ax,z)){a.tz=null;for(let q=.15;q<1.6&&a.tz==null;q+=.15)for(const w of [z+q,z-q])if(a.tz==null&&w<(far?-15.3:-5.5)&&w>(far?-17.6:-7.9)&&!Nav.solid(ax,w)&&!Nav.solid(g.position.x,w))a.tz=w;if(a.tz==null)a.dir*=-1}
   else if(a.tz!=null&&!Nav.solid(ax,a.z)&&Nav.clear([g.position.x,z],[g.position.x,a.z]))a.tz=null;
   const nz=z+clamp((a.tz==null?a.z:a.tz)-z,-.7*dt,.7*dt),nx=g.position.x+a.dir*sp*dt;if(inside||!Nav.solid(g.position.x,nz))g.position.z=nz;if(inside||!Nav.solid(nx,g.position.z))g.position.x=nx}
  const ry=a.dir>0?Math.PI/2:-Math.PI/2;let d=ry-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*5);
  a.ph+=dt*sp*(a.kind=='cat'?18:9);a.sit=(a.sit||0)+((a.state=='sit'?1:0)-(a.sit||0))*Math.min(1,dt*4);if(a.kind=='cat'){a.lk=(a.lk||0)-dt;if(a.lk<-9)a.lk=3.5;a.o.lick+=((a.lk>0&&a.sit>.8?1:0)-a.o.lick)*Math.min(1,dt*5)}else{a.tw=(a.tw||2)-dt;if(a.tw<0){a.tw=RR(1.5,5);a.o.twitch=1;a.o.twEar=Math.random()<.5?0:1}a.o.twitch=(a.o.twitch||0)*Math.exp(-dt*7)}
  const tip=a.o.pose(a.sit,a.ph,walking);
  a.o.head.rotation.x=tip+(a.state=='sniff'?.5+Math.sin(T*9)*.08:Math.sin(T*1.5+a.t)*.05);a.o.head.rotation.y=walking?0:Math.sin(T*.7+a.t)*.5;
  if(a.o.lick>.02)a.o.head.rotation.set(tip+a.o.lick*(.55+Math.sin(T*9)*.1),a.o.lick*.25,a.o.lick*.2);else a.o.head.rotation.z=walking?0:Math.sin(T*.9+a.t)*.1;
  {const dg=a.kind=='dog',hz=dg?(a.state=='sit'?7:10):1.8,am=dg?.34:.2;a.o.tail.rotation.y=Math.sin(T*hz)*am;a.o.tail.rotation.x=dg?0:a.sit*-1.1;Beasts.wave(a.o,T,hz,dg?.2:.24,dg?0:.1)}
  g.position.y=walking?Math.abs(Math.sin(a.ph))*.02:0}
 for(const pg of pigeons){const g=pg.o.g;pg.t-=dt;
  const near=people.some(p=>!p.gone&&Math.hypot(p.f.g.position.x-g.position.x,p.f.g.position.z-g.position.z)<1.3)||animals.some(a=>a.kind=='dog'&&Math.hypot(a.o.g.position.x-g.position.x,a.o.g.position.z-g.position.z)<1.2);
  if(pg.state=='peck'){pg.o.bob(Math.max(0,Math.sin(T*5+g.id))*Math.max(0,Math.sin(T*.9+g.id)));pg.o.flap(null);if(pg.t<0){g.rotation.y+=RR(-1,1);pg.t=RR(1,3);pg.go=Math.random()<.7?RR(.3,1):0}
   if(pg.go>0){pg.go-=dt;const v=.34*dt,x=g.position.x+Math.sin(g.rotation.y)*v,z=g.position.z+Math.cos(g.rotation.y)*v;if(!Nav.solid(x,z)){g.position.x=x;g.position.z=z}else pg.go=0;pg.o.strut(T*15)}
   if(near){pg.state='fly';pg.t=RR(2.5,4);pg.v.set(RR(-2,2),RR(2.5,3.5),RR(-2,-.6))}}
  else{g.position.addScaledVector(pg.v,dt);pg.v.y-=dt*1.4;if(g.position.z>-6.2){g.position.z=-6.2;pg.v.z=-Math.abs(pg.v.z)-.5}g.position.x=Math.max(-20,Math.min(20,g.position.x));pg.o.bob(0);pg.o.flap(Math.sin(T*30)*.9);g.rotation.y=Math.atan2(pg.v.x,pg.v.z);
   if(pg.t<0&&g.position.y<.12){g.position.y=.082;g.position.x=Math.max(-20,Math.min(20,g.position.x));g.position.z=Math.max(-7.6,Math.min(-6.2,g.position.z));pg.state='peck';pg.t=RR(1,3)}
   if(g.position.y<.082){g.position.y=.082;pg.v.y=Math.max(pg.v.y,0);pg.v.multiplyScalar(.9)}}}
 if((flockWait-=dt)<=0){flockX+=dt*7;const y=17+Math.sin(T*.3)*1.5;flock.forEach(f=>{f.o.g.position.set(flockX+f.off.x,y+f.off.y,26+f.off.z);f.o.g.rotation.y=Math.PI/2;f.o.flap(Math.sin(T*9+f.ph)*.7+.1);f.o.g.visible=true});
  if(flockX>75){flockX=-75;flockWait=RR(12,25);flock.forEach(f=>f.o.g.visible=false)}}}

/* ตึก ต้นไม้ ป้าย ที่บังระหว่างกล้องกับร้าน จะค่อย ๆ จางลง */
const occRay=new THREE.Ray(),occP=new THREE.Vector3();let occT=0;
function fadeOpp(dt){if(pov)OCC.forEach(e=>e.want=1);else if((occT-=dt)<=0){occT=.12;OCC.forEach(e=>e.want=1);const cp=camera.position;
  [[0,0,0],[2.2,0,0],[-2.2,0,0],[0,1.6,0],[0,-.6,0]].forEach(([dx,dy,dz])=>{occRay.origin.copy(cp);const dir=occRay.direction.set(cur.t[0]+dx,cur.t[1]+dy,cur.t[2]+dz).sub(cp),far=dir.length()-.3;dir.normalize();
   OCC.forEach(e=>{if(e.want==1&&e.box.some(b=>occRay.intersectBox(b,occP)&&occP.distanceTo(cp)<far))e.want=.13})})}   /* boxes as they stood when built: many of these meshes have been joined into others since */
 OCC.forEach(e=>{const nf=e.f+(e.want-e.f)*Math.min(1,dt*6);if(Math.abs(nf-e.f)<.002&&Math.abs(e.want-e.f)<.002)return;e.f=Math.abs(e.want-nf)<.005?e.want:nf;const f=e.f;
  e.mats.forEach(x=>{const tr=f<.995||x.t;if(tr!==x.m.transparent){x.m.transparent=tr;x.m.needsUpdate=true}x.m.opacity=x.o*f;x.m.depthWrite=f>.95})})}
/* รถวิ่งผ่าน */
/* รถยนต์: ตัวถังโค้งจาก ExtrudeGeometry + กระจก + ล้อแม็ก + ไฟหน้า/ท้าย */
function B2(par,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o}
/* cars.js; near lane (z -9.6) drives to +x, far lane the other way */
const cars=[[-14,-9.6,3.2,'sedan',0xb8323a],[12,-13.2,-2.5,'song',0x2f6fa8],[-50,-9.6,3,'taxi',0],[48,-13.2,-2.8,'pickup',0xe9ebee],[-33,-9.6,2.9,'van',0xe6e2d8],[31,-13.2,-3,'hatch',0x2f4a66]].map(([x,z,v,kind,col])=>{const g=new THREE.Group(),body=Cars.make(kind,col);body.rotation.y=v>0?0:Math.PI;g.add(body);
 add(g,x,0,z);return{g,v}});
/* ---------- ตัวร้าน ---------- */
plane(0,.005,-.25,12,9.5,World.mats.shopFloor,0,-Math.PI/2);
plane(-6,1.9,-.25,9.5,3.8,World.mats.shopWall,Math.PI/2);plane(6,1.9,-.25,9.5,3.8,World.mats.shopWall,-Math.PI/2);
const red=mt(0xb3121f,{roughness:.6});
[[-5.75,.5],[-1.22,.24],[1.22,.24],[5.75,.5]].forEach(([x,w])=>box(x,1.4,-5,w,2.8,.24,red));box(0,3.3,-5,12,1,.24,red);
[-3.42,3.42].forEach(x=>{box(x,.25,-5,4.16,.5,.22,0x3a3d45);add(new THREE.Mesh(new THREE.PlaneGeometry(4.16,2.3),glass),x,1.65,-5);[-.7,.7].forEach(d=>box(x+d,1.65,-5,.05,2.3,.08,0x30333a))});
const doors=[-1,1].map(sg=>{const g=new THREE.Group();add(new THREE.Mesh(new THREE.PlaneGeometry(1.08,2.65),glass),0,1.36,0,g);[[0,.05,1.1,.1],[0,2.67,1.1,.08],[-.52,1.36,.06,2.65],[.52,1.36,.06,2.65],[-sg*.38,1.15,.05,.6]].forEach(([x,y,w,h])=>box(x,y,0,w,h,.07,0xd7dbe2,g));add(g,sg*.55,0,-4.88);return{g,sg}});
box(0,2.77,-4.9,2.5,.12,.2,0x30333a);
/* ---- the shop's own sign: real raised letters on a lacquered board with a gold frame and marquee bulbs ---- */
/* outlines (SIGN_PATHS, 1000 = 1 em) → one solid mesh: material 0 = face, 1 = sides */
function letters(key,size,depth,bevel,face,side){const shapes=[],k=size/1000;for(const d of SIGN_PATHS[key].g){const sp=new THREE.ShapePath();for(const [,op,arg] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)){const n=arg.trim().split(' ').map(v=>v*k);
  if(op=='M')sp.moveTo(n[0],n[1]);else if(op=='L')sp.lineTo(n[0],n[1]);else if(op=='Q')sp.quadraticCurveTo(...n);else if(op=='C')sp.bezierCurveTo(...n)}shapes.push(...sp.toShapes())}
 const g=new THREE.ExtrudeGeometry(shapes,{depth,curveSegments:bevel?5:3,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel*.7,bevelSegments:2}),m=new THREE.Mesh(g,[face,side]);m.castShadow=true;m.userData.w=SIGN_PATHS[key].w*k;return m}
{const G=new THREE.Group();G.position.set(0,3.33,-5.12);G.rotation.y=Math.PI;scene.add(G);
 const gold=mt(0xe2ac45,{roughness:.32,metalness:.55,emissive:0x6b3f08,emissiveIntensity:.55}),ivory=new THREE.MeshBasicMaterial({color:0xfff8ea}),amber=new THREE.MeshBasicMaterial({color:0xffdf8c}),deep=mt(0x6d0a12,{roughness:.6}),lacq=new THREE.MeshStandardMaterial({roughness:.35,emissive:0xffffff,emissiveIntensity:.35,map:null});
 lacq.map=lacq.emissiveMap=tex(512,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d92535');g.addColorStop(.45,'#b8141f');g.addColorStop(1,'#7f0b14');c.fillStyle=g;c.fillRect(0,0,w,h);const r=c.createRadialGradient(w*.34,h*.5,4,w*.34,h*.5,w*.3);r.addColorStop(0,'rgba(255,190,120,.45)');r.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=r;c.fillRect(0,0,w,h)});
 const W=9.7,H=.96;box(0,0,.05,W,H,.12,lacq,G,false);
 [[0,H/2,W+.12,.07],[0,-H/2,W+.12,.07],[-W/2,0,.07,H],[W/2,0,.07,H]].forEach(([x,y,w,h])=>box(x,y,.1,w,h,.16,gold,G,false));
 const n=34,bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,8,6),new THREE.MeshBasicMaterial({color:0xffefb8}),n*2),M=new THREE.Matrix4();for(let i=0;i<n*2;i++)bulbs.setMatrixAt(i,M.makeTranslation(-W/2+.2+(i%n)*(W-.4)/(n-1),i<n?.39:-.39,.125));G.add(bulbs);
 /* little computer */
 const pc=new THREE.Group();pc.position.set(-4.05,.03,.11);G.add(pc);box(0,.06,.06,.74,.5,.12,ivory,pc);box(0,.06,.125,.63,.39,.02,mt(0x0f172a,{roughness:.3}),pc,false);const lit=new THREE.MeshBasicMaterial({color:0x67e8f9});[[-.1,.16,.34],[-.17,.07,.2],[-.05,-.02,.44]].forEach(([x,y,w])=>box(x,y,.14,w,.035,.02,lit,pc,false));box(0,-.23,.05,.12,.1,.08,gold,pc);box(0,-.29,.06,.4,.05,.14,gold,pc);
 const name=letters('com',.86,.1,.018,ivory,gold);name.position.set(-3.4,-.3,.12);G.add(name);
 const tag=letters('tag',.315,.05,0,amber,deep);tag.position.set(4.62-tag.userData.w,-.1,.12);G.add(tag)}
sign(0,3.2,-4.86,3.6,.5,0,plate('ยินดีต้อนรับ · WELCOME',62),1024,150);
{const aw=new THREE.Mesh(new THREE.BoxGeometry(12.2,.07,1.15),mt(0xffffff,{map:rep(tex(128,64,(c)=>{c.fillStyle='#d92b38';c.fillRect(0,0,64,64);c.fillStyle='#fff';c.fillRect(64,0,64,64)}),10,1)}));aw.rotation.x=-.28;add(aw,0,2.66,-5.62)}
sign(-3.4,2.08,-5.17,1.86,.60,Math.PI,(c,w,h)=>{c.fillStyle='#05070a';c.beginPath();c.roundRect?c.roundRect(4,4,w-8,h-8,30):c.rect(4,4,w-8,h-8);c.fill();c.strokeStyle='#ff3d71';c.lineWidth=6;c.shadowColor='#ff3d71';c.shadowBlur=18;c.stroke();c.shadowColor='#4ade80';c.shadowBlur=24;c.fillStyle='#b6ffcf';c.font=`bold 84px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('OPEN',w/2-60,h/2+4);c.shadowColor='#facc15';c.fillStyle='#fff3b0';c.font=`bold 56px ${World.FT}`;c.fillText('เปิด',w/2+150,h/2+6)},512,164);
/* ---------- ตัวตึกชั้นบน + หลังคา (แสดงตอนดูจากด้านนอก จะได้ไม่บังมุมมองในร้าน) ---------- */
const upper=new THREE.Group();scene.add(upper);
const winTex=tex(256,256,(c,w,h)=>{c.fillStyle='#e8e2d6';c.fillRect(0,0,w,h);c.fillStyle='#2b2f36';c.fillRect(20,20,216,216);
 const g=c.createLinearGradient(0,30,0,226);g.addColorStop(0,'#9fc3dc');g.addColorStop(1,'#4f6f8a');c.fillStyle=g;c.fillRect(30,30,196,196);
 c.fillStyle='#f5efe0';for(let i=0;i<9;i++)c.fillRect(30,34+i*12,196,7);c.fillStyle='#2b2f36';c.fillRect(124,30,8,196);c.fillRect(30,124,196,6);
 c.fillStyle='#c9c2b3';c.fillRect(12,226,232,16)});
const winMat=new THREE.MeshStandardMaterial({map:winTex,emissive:0xffd9a0,emissiveMap:winTex,emissiveIntensity:0,roughness:.5});
const cream=mt(0xf1ebe0,{roughness:.9}),trim=mt(0xb3121f,{roughness:.6}),dark=mt(0x2b2f36,{roughness:.7});
box(0,5.85,-5.02,12.26,4.1,.3,cream,upper);                                   /* ผนังหน้าชั้น 2-3 */
[4.0,7.75].forEach(y=>box(0,y,-5.21,12.24,.18,.3,trim,upper));                 /* คิ้วแบ่งชั้น */
[[-6.05,0],[6.05,0]].forEach(([x])=>box(x,3.9,-.25,.19,7.8,9.5,cream,upper)); /* ผนังข้าง */
box(0,3.9,4.55,12.26,7.8,.22,cream,upper);                                     /* ผนังหลัง */
box(0,7.86,-.25,12.22,.14,9.56,mt(0x9aa0a8),upper);                              /* หลังคา */
box(0,8.15,-5.1,12.24,.45,.25,cream,upper);box(0,8.15,4.55,12.24,.45,.24,cream,upper);[-6.0,6.0].forEach(x=>box(x,8.14,-.25,.2,.45,9.4,cream,upper)); /* ราวกันตก */
[[4.75,1],[6.75,0]].forEach(([y,floor])=>[-3.9,0,3.9].forEach((x,i)=>{
 const p=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.45),winMat);p.position.set(x,y+.05,-5.18);p.rotation.y=Math.PI;upper.add(p);
 box(x,y-.8,-5.3,2.4,.1,.3,dark,upper);                                       /* ขอบหน้าต่าง */
 if(floor&&i!=1){const ac=box(x+.75,y-.55,-5.38,.75,.48,.3,mt(0xdfe3e8,{roughness:.6}),upper);[-1,1].forEach(()=>{});const gr=new THREE.Mesh(new THREE.CircleGeometry(.17,16),mt(0x8a9098));gr.position.set(x+.75,y-.55,-5.54);gr.rotation.y=Math.PI;upper.add(gr)}}));
{const R=relief(0,-5.17,-1),o={base:'#f1ebe0',trim:'#b3121f',shopCol:'#b3121f',iron:'#23272f'};[4.75,6.75].forEach((y,k)=>[-3.9,0,3.9].forEach((x,i)=>windowKit(R,x,y+.05,1.9,1.24,k?2:3,o)));
 [-5.9,-2,2,5.9].forEach(x=>{R(x,5.95,.08,.34,3.7,.16,'#e4dccd');R(x,7.5,.12,.44,.18,.24,o.trim);R(x,5.7,.172,.12,2.7,.03,'#cfc5b2')});R(0,5.72,.09,12.2,.12,.18,o.trim);R(0,7.86,.16,12.27,.12,.34,o.trim);R(0,7.74,.1,12.2,.12,.2,'#fff6ea');for(let i=-6;i<6.1;i+=.4)R(i,7.6,.1,.16,.13,.16,'#d9404b');R(0,8.42,.02,12.27,.09,.36,'#d9404b');[-5.92,5.92].forEach(x=>{R(x,8.5,0,.38,.6,.46,'#e4dccd',{back:1});R.ball(x,8.95,0,.17,'#f2c14e')});R.done(upper)}
/* ป้ายตั้ง .COM ข้างตึก + โลโก้บนหลังคา */
{const vs=new THREE.Mesh(new THREE.PlaneGeometry(.9,3.2),new THREE.MeshBasicMaterial({map:tex(128,456,(c,w,h)=>{c.fillStyle='#b3121f';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#fff';c.textAlign='center';c.font=`bold 72px ${World.FT}`;['.','C','O','M'].forEach((ch,i)=>c.fillText(ch,w/2,90+i*104))})}));vs.position.set(-5.55,5.9,-5.42);vs.rotation.y=Math.PI;upper.add(vs);
 box(-5.55,5.9,-5.32,.95,3.25,.12,dark,upper)}
{const rs=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.1),new THREE.MeshBasicMaterial({map:tex(512,134,(c,w,h)=>{c.fillStyle='#14181f';c.fillRect(0,0,w,h);c.fillStyle='#4fd1c5';c.font=`bold 84px ${World.FT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('.COM',w/2,h/2+4);c.strokeStyle='#4fd1c5';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12)}),transparent:true}));rs.position.set(1.8,8.95,-5.2);rs.rotation.y=Math.PI;upper.add(rs);
 [-.3,3.9].forEach(x=>box(x,8.45,-5.15,.08,.7,.08,dark,upper))}
/* ถังน้ำและแอร์บนหลังคา */
{const tank=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.1,18),mt(0x3b82c4,{roughness:.5}));tank.position.set(-3.5,8.5,2.5);tank.castShadow=true;upper.add(tank);box(4,8.2,2,1.1,.6,.7,0xdfe3e8,upper)}
upper.visible=false;upper.traverse(o=>{if(o.isMesh)o.castShadow=false});
/* the sister of the OPEN sign: a neon game pad and what the shop does for nothing. No real makers' names */
sign(3.4,2.08,-5.17,2.36,.60,Math.PI,(c,w,h)=>{const neon=(col,blur=20)=>{c.shadowColor=col;c.shadowBlur=blur};c.fillStyle='#05070a';c.beginPath();c.roundRect?c.roundRect(4,4,w-8,h-8,30):c.rect(4,4,w-8,h-8);c.fill();c.lineWidth=6;c.lineJoin=c.lineCap='round';neon('#2dd4bf',18);c.strokeStyle='#2dd4bf';c.stroke();
 c.save();c.translate(112,h/2+4);neon('#ff6aa2');c.strokeStyle='#ffd3e4';c.lineWidth=5;c.beginPath();c.moveTo(-34,-32);c.bezierCurveTo(-12,-25,12,-25,34,-32);c.bezierCurveTo(60,-32,70,14,64,34);c.bezierCurveTo(56,50,38,34,26,17);c.lineTo(-26,17);c.bezierCurveTo(-38,34,-56,50,-64,34);c.bezierCurveTo(-70,14,-60,-32,-34,-32);c.stroke();c.beginPath();c.moveTo(-32,-17);c.lineTo(-32,5);c.moveTo(-43,-6);c.lineTo(-21,-6);c.stroke();neon('#facc15',12);c.fillStyle='#fff3b0';[[32,-15],[43,-5],[21,-5],[32,5]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,4.6,0,7);c.fill()});c.restore();
 c.textAlign='left';c.textBaseline='middle';neon('#facc15',22);c.fillStyle='#fff3b0';c.font=`bold 68px ${World.FT}`;c.fillText('จัดสเปคฟรี',214,62);neon('#2dd4bf',14);c.fillStyle='#c9fff5';c.font=`bold 32px ${World.FT}`;c.fillText('ลองเล่นก่อนซื้อได้ · ผ่อน 0%',216,120)},645,164);
/* เคสโชว์ */
/* every PC in the shop: a hollow case with real parts inside, glass on the right (+x) and front (-z). Built once per colour (0 graphite, 1 white), copies share the geometry.
   hue = base colour of the lights, span = how far the three light groups sit apart */
const PCT=[];
function pcModel(hue,span=.1,style=0){const T0=PCT[style]||(PCT[style]=pcBuild(style)),pc=new THREE.Group(),hues=[0,1,2].map(()=>({value:new THREE.Color()})),glowM=new THREE.MeshBasicMaterial({vertexColors:true});   /* one mesh for the three sets of lights: the vertex colour says which set, the shader has the colour of the moment */
 glowM.onBeforeCompile=s=>{hues.forEach((u,i)=>s.uniforms['hue'+i]=u);s.fragmentShader='uniform vec3 hue0,hue1,hue2;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vColor.r*hue0+vColor.g*hue1+vColor.b*hue2;')};
 T0.children.forEach(o=>{const q=new THREE.Mesh(o.geometry,o.material===T0.userData.rgb?glowM:o.material);q.position.copy(o.position);q.rotation.copy(o.rotation);q.castShadow=o.castShadow;q.renderOrder=o.renderOrder;q.userData.live=1;pc.add(q)});
 const lit=pc.userData.lit=pc.children.find(o=>o.material===glowM);lit.onBeforeRender=()=>{const t=performance.now()/1000;hues.forEach((u,i)=>u.value.setHSL((hue+span*Math.sin(t*.5+i*1.6)+1)%1,.9,.64))};return pc}
function pcBuild(style){const pc=new THREE.Group();
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5},o)),blk=style?M(0xaab2c4,{metalness:.1}):M(0x181b24,{metalness:.45,roughness:.4}),dk=style?M(0x5d667e):M(0x0b0d13),alu=M(0xcfd5e2,{metalness:.8,roughness:.25}),slv=[M(0xf4f6ff),M(0x9a86ff),M(0x45d6c8)],rgb=[0,1,2].map(()=>new THREE.MeshBasicMaterial({color:0xffffff}));
 const put=(g,m,x,y,z,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.castShadow=m===blk;pc.add(o);return o},B=(w,h,d,m,x,y,z)=>put(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const w=.5,h=.86,d=.74,L=-w/2,R=w/2,F=-d/2,K=d/2;
 /* frame: floor, roof, solid left wall and back; glass on the right and the front */
 B(w,.035,d,blk,0,.0175,0);B(w,.03,d,blk,0,h,0);B(.02,h,d,blk,L,h/2,0);B(w,h,.02,blk,0,h/2,K);[[R,K],[L,F]].forEach(([x,z])=>B(.026,h,.026,blk,x,h/2,z));
 B(.012,.012,d-.04,rgb[0],R-.012,.045,0);B(w-.04,.012,.012,rgb[0],0,.045,F+.012);B(.012,.012,d-.04,rgb[1],R-.012,h-.024,0);B(w-.04,.012,.012,rgb[1],0,h-.024,F+.012);
 for(let i=0;i<7;i++)B(.006,.5-i*.05,.012,rgb[i%3],L-.011,h/2,-.24+i*.08);   /* light bars on the solid side */
 B(.1,.3,.006,alu,-.14,.62,K+.011);for(let i=0;i<5;i++)B(.07,.022,.008,dk,-.14,.52+i*.05,K+.013);
 /* back wall of the chamber: graphite board with traces */
 const board=tex(256,256,(c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,style?'#aeb8cf':'#1d2540');g.addColorStop(1,style?'#7d88a6':'#101526');c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle=style?'rgba(70,90,150,.45)':'rgba(125,211,252,.5)';c.lineWidth=2;for(let i=0;i<14;i++){const y=14+i*17;c.beginPath();c.moveTo(0,y);c.lineTo(60+i*7,y);c.lineTo(90+i*7,y+26);c.lineTo(W,y+26);c.stroke()}c.fillStyle='#e2b354';for(let i=0;i<40;i++)c.fillRect((i*61)%W,(i*97)%H,5,3);});
 put(new THREE.PlaneGeometry(.5,.54),new THREE.MeshBasicMaterial({map:board}),L+.045,.53,.06,Math.PI/2);B(.03,.55,.51,dk,L+.026,.53,.06);
 B(.05,.08,.3,alu,L+.07,.765,.1);B(.05,.2,.06,alu,L+.07,.62,.28);                                     /* power-stage heatsinks */
 [0,1,2,3].forEach(i=>{B(.075,.2,.016,dk,L+.085,.62,-.06-i*.03);B(.012,.2,.018,rgb[i%3],L+.128,.62,-.06-i*.03)});   /* memory */
 /* liquid cooler: pump with a little screen, two tubes, radiator and fans under the roof */
 put(new THREE.CylinderGeometry(.085,.085,.07,28),dk,L+.085,.61,.12,0,Math.PI/2);put(new THREE.TorusGeometry(.082,.009,8,32),rgb[2],L+.122,.61,.12,Math.PI/2);
 const lcd=tex(128,128,(c)=>{c.fillStyle='#070b18';c.fillRect(0,0,128,128);c.textAlign='center';c.fillStyle='#7dd3fc';c.font='bold 20px "Sign Mitr",sans-serif';c.fillText('CPU',64,36);c.fillStyle='#fff';c.font='bold 46px "Sign Mitr",sans-serif';c.fillText('42°',68,82);c.fillStyle='#86efac';c.fillRect(34,96,42,6);c.fillStyle='#334155';c.fillRect(76,96,18,6)});
 put(new THREE.CircleGeometry(.072,28),new THREE.MeshBasicMaterial({map:lcd}),L+.1215,.61,.12,Math.PI/2);
 const tube=(p,r,m,n=16)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),n,r,5),m,0,0,0);
 [0,.045].forEach(o=>tube([[L+.1,.66,.1+o],[L+.24,.7,.06+o],[L+.27,.76,-.1+o],[L+.24,.8,-.2+o]],.013,dk));
 B(.3,.035,.62,dk,.02,.825,-.02);
 const fan=(x,y,z,r,ry,rx,m)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,0,'YXZ');g.updateMatrix();const a=(geo,mat,px=0,py=0,pz=0,rz=0)=>{const o=new THREE.Mesh(geo,mat);const mm=new THREE.Matrix4().makeRotationZ(rz);mm.setPosition(px,py,pz);o.geometry.applyMatrix4(mm.premultiply(g.matrix));pc.add(o)};
  a(new THREE.TorusGeometry(r,r*.1,5,20),m);a(new THREE.TorusGeometry(r*.3,r*.05,4,12),m,0,0,.004);a(new THREE.CircleGeometry(r*.28,14),dk,0,0,.003);for(let i=0;i<7;i++){const t=i*Math.PI*2/7;a(new THREE.BoxGeometry(r*.62,r*.3,.003),fanM,Math.cos(t)*r*.6,Math.sin(t)*r*.6,0,t+.35)}};
 const fanM=M(style?0xf4f6ff:0x596180);
 [-.21,-.02,.17].forEach((z,i)=>fan(.02,.795,z,.082,0,Math.PI/2,rgb[i]));        /* roof */
 [.2,.4,.6].forEach((y,i)=>{fan(.12,y+.02,K-.03,.082,Math.PI,0,rgb[(i+1)%3]);fan(.1,y+.02,K+.016,.085,0,0,rgb[(i+1)%3])});     /* back, seen from both sides */
 /* graphics card standing up, three fans to the glass */
 B(.07,.21,.56,dk,L+.15,.235,-.05);B(.012,.215,.57,alu,L+.185,.235,-.05);B(.014,.016,.57,rgb[1],L+.187,.335,-.05);[-.235,-.05,.135].forEach((z,i)=>fan(L+.198,.225,z,.076,Math.PI/2,0,rgb[i]));
 put(new THREE.PlaneGeometry(.3,.05),new THREE.MeshBasicMaterial({transparent:true,map:tex(256,44,(c)=>{c.fillStyle='#fff';c.font='italic bold 34px "Sign Kanit",sans-serif';c.textAlign='center';c.fillText('NOVA X9',128,34)})}),L+.187,.366,-.05,Math.PI/2);
 B(.24,.09,.6,blk,.1,.08,.04);B(.004,.03,.4,rgb[2],.221,.09,.04);                                       /* power supply cover */
 for(let i=0;i<9;i++)tube([[.0+i*.004,.12,.1+i*.013],[-.02,.26+i*.006,.2+i*.008],[L+.16,.44+i*.004,.25+i*.004],[L+.07,.5+i*.012,.3]],.0055,slv[i%3],10);   /* sleeved cables */
 for(let i=0;i<6;i++)tube([[.04,.12,-.12+i*.013],[.03,.3,-.1+i*.013],[L+.15,.37,-.09+i*.013],[L+.14,.34,-.09+i*.013]],.0055,slv[i%3],10);
 const glass=new THREE.MeshPhysicalMaterial({color:0xbfe6ff,transparent:true,opacity:.1,roughness:.04,metalness:.3,depthWrite:false});
 put(fuse([[.004,h-.03,d-.02,R,0],[w-.02,h-.03,.004,0,F]].map(([a,b,c,x,z])=>new THREE.BoxGeometry(a,b,c).translate(x,h/2,z))),glass,0,0,0).renderOrder=3;
 pack(pc);bake(pc,true);
 {const l=pc.children.filter(o=>rgb.includes(o.material)),G=fuse(l.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)})),c=[];l.forEach(o=>{const q=rgb.indexOf(o.material),k=(o.geometry.index||o.geometry.attributes.position).count;for(let i=0;i<k;i++)c.push(+(q==0),+(q==1),+(q==2));pc.remove(o)});G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));put(G,rgb[0],0,0,0)}
 pc.children.forEach(o=>o.castShadow=false);
 /* one plain box throws the shadow instead of 13,000 triangles */
 put(new THREE.BoxGeometry(w,h,d),shadeM,0,h/2,0).castShadow=true;pc.userData.rgb=rgb[0];pc.children.forEach(o=>{o.geometry.userData.shared=1});return pc}
/* hues chosen as calm pairs, every other case white */
let pcN=0;const PCHUE=[[.52,.06],[.92,.05],[.72,.08],[.44,.06],[.08,.04],[.6,.1],[.85,.08],[.5,.12]];
function showPC(x,y,z,ry){const i=pcN++,g=pcModel(...PCHUE[i%PCHUE.length],i%2);g.scale.setScalar(.74);g.rotation.y=ry;add(g,x,y,z);return g}
/* draw-call saver: bake a model's opaque parts into one matte + one metal mesh (colour per vertex); animated (Basic) and glass (Physical) parts stay separate */
const PACK=[[.8,.05],[.38,.75]].map(([roughness,metalness])=>new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness}));
/* NPC joints: merge every plain-coloured piece into one vertex-coloured flat mesh (1-2 draw calls per joint instead of one per colour) */
const NPCVC=[0,1].map(d=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:.05,side:d?THREE.DoubleSide:THREE.FrontSide}));
function packVC(j){NPCVC.forEach((mat,dbl)=>{const P=[],N=[],C=[];j.children.filter(o=>o.isMesh&&!o.children.length&&!o.userData.live&&!Array.isArray(o.material)&&!o.material.map&&!o.material.transparent&&(o.material.side===THREE.DoubleSide)==!!dbl).forEach(o=>{o.updateMatrix();const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix),c=o.material.color,a=q.attributes.position.array,n=q.attributes.normal.array;for(let i=0;i<a.length;i+=3){C.push(c.r,c.g,c.b);P.push(a[i],a[i+1],a[i+2]);N.push(n[i],n[i+1],n[i+2])}q.dispose();j.remove(o);if(!o.geometry.userData.shared)o.geometry.dispose()});
  if(!P.length)return;const geo=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([n,a])=>geo.setAttribute(n,new THREE.Float32BufferAttribute(a,3)));const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;j.add(m)})}
function pack(g){PACK.forEach((mat,metal)=>{const P=[],N=[],C=[];g.children.filter(o=>o.isMesh&&o.material.type=='MeshStandardMaterial'&&(o.material.metalness>.4)==!!metal).forEach(o=>{o.updateMatrix();const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix),c=o.material.color,a=q.attributes.position.array;for(let i=0;i<a.length;i+=3){C.push(c.r,c.g,c.b);P.push(a[i],a[i+1],a[i+2]);N.push(q.attributes.normal.array[i],q.attributes.normal.array[i+1],q.attributes.normal.array[i+2])}g.remove(o);o.geometry.dispose()});
 if(!P.length)return;const geo=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([n,a])=>geo.setAttribute(n,new THREE.Float32BufferAttribute(a,3)));const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m)})}
function table(x,z,w,d){box(x,.72,z,w,.08,d,World.mats.counter);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(x+a*(w/2-.1),.34,z+b*(d/2-.1),.09,.68,.09,0x2d3038))}
table(-3.4,-4.2,2.6,.8);table(3.4,-4.2,2.6,.8);[-4.1,-2.7,2.7,4.1].forEach((x,i)=>showPC(x,.76,-4.2,-Math.PI/2));
table(-2.9,1.1,1.8,1);showPC(-3.36,.76,1.06,-1.18);   /* its glass side looks at whoever tries it out */
/* what the displays play: a round of a shooting game, drawn live. Everything in it is made up here: a small ray-cast arena, training drones, a player that never tires */
const CLIP=(()=>{const W=384,H=216,cv=document.createElement('canvas');cv.width=W;cv.height=H;const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;const c=cv.getContext('2d'),LOW=Settings.st.q=='low',NC=LOW?64:128,FOV=1.15,PI=Math.PI;
 /* 1 concrete · 2 teal light strip · 3 crates · 4 orange doors */
 const MAP=['111121111211','1..........1','1..33..1...2','2..3...1...1','1......4...1','1.11.......1','1..1..33...2','2.....3....1','1..4......11','1..1..1.3..1','1.....1....2','112111121111'],at=(x,y)=>+(MAP[y|0]||'')[x|0]||0,WP=[[1.6,1.6],[5.8,1.7],[5.5,4.4],[1.7,4.5],[1.6,7.4],[4.5,8.2],[4.6,10.4],[8.3,10.3],[7.6,7.6],[10.2,7.4],[10.2,1.8],[9.0,5.0],[6.0,4.6],[4.4,3.4],[2.0,2.6]];
 const COL={1:[196,188,172],2:[92,124,140],3:[196,142,82],4:[214,120,58]},hit=(x,y,a)=>{const dx=Math.cos(a),dy=Math.sin(a);let mx=x|0,my=y|0;const ax=Math.abs(1/dx),ay=Math.abs(1/dy),sx=dx<0?-1:1,sy=dy<0?-1:1;let px=(dx<0?x-mx:mx+1-x)*ax,py=(dy<0?y-my:my+1-y)*ay,s_=0;for(let i=0;i<30;i++){if(px<py){px+=ax;mx+=sx;s_=0}else{py+=ay;my+=sy;s_=1}const k=at(mx+.5,my+.5);if(k){const d=s_?py-ay:px-ax;return[d,k,s_,((s_?x+d*dx:y+d*dy)%1+1)%1]}}return[30,1,0,0]};
 const ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),RN=()=>Math.random();let P,wp,B,score,ammo,rel,fire,kick,flash,mark,feed,time,sparks,round=0,last=-1;
 const drone=()=>{for(let i=0;i<40;i++){const x=1+RN()*10,y=1+RN()*10;if(!at(x,y)&&!at(x+.3,y)&&!at(x-.3,y)&&!at(x,y+.3)&&!at(x,y-.3)&&Math.hypot(x-P.x,y-P.y)>2.4)return{x,y,h:3,ph:RN()*6,n:10+RN()*89|0,hot:0}}return null};
 const fresh=()=>{P={x:1.6,y:1.6,a:0,bob:0,hp:100};wp=1;score=0;ammo=30;rel=fire=kick=flash=mark=0;feed=[];sparks=[];time=90;round++;B=[];for(let i=0;i<6;i++){const d=drone();d&&B.push(d)}};
 function step(dt){time-=dt;if(time<=0)return fresh();kick*=Math.exp(-dt*14);flash-=dt;mark-=dt;fire-=dt;
  /* the nearest drone in sight is dealt with first; otherwise on to the next corner */
  let tg=null,td=8;for(const d of B){d.ph+=dt*2;d.hot=Math.max(0,d.hot-dt*4);const r=Math.hypot(d.x-P.x,d.y-P.y),a=Math.atan2(d.y-P.y,d.x-P.x);d.see=hit(P.x,P.y,a)[0]>r;if(d.see&&r<td&&Math.abs(ang(a-P.a))<1.3){td=r;tg=d}else if(d.see&&r<6)P.hp=Math.max(22,P.hp-dt*1.2)}
  if(rel>0){rel-=dt;if(rel<=0)ammo=30}else if(ammo<=0)rel=1.5;
  const [wx,wy]=WP[wp],dx=wx-P.x,dy=wy-P.y,l=Math.hypot(dx,dy),go=Math.atan2(dy,dx);if(l<.25)wp=(wp+1)%WP.length;const want=tg?Math.atan2(tg.y-P.y,tg.x-P.x)+Math.sin(time*7)*.012:go,e=ang(want-P.a);P.a+=e*Math.min(1,dt*(tg?9:4));
  const v=(tg?.55:2.1)*(tg||Math.abs(ang(go-P.a))<1.2?1:.2);P.x+=dx/(l||1)*v*dt;P.y+=dy/(l||1)*v*dt;P.bob+=v*dt*4.2;P.hp=Math.min(100,P.hp+dt*2.5);
  if(tg&&Math.abs(e)<.07&&rel<=0&&fire<=0&&ammo>0){fire=.125;ammo--;kick=1;flash=.05;if(RN()<.6){mark=.14;tg.hot=1;if(--tg.h<=0){score+=100;feed.unshift({n:tg.n,t:3});feed.length=Math.min(3,feed.length);for(let i=0;i<14;i++)sparks.push({x:tg.x,y:tg.y,z:.5,vx:(RN()-.5)*2.4,vy:(RN()-.5)*2.4,vz:RN()*2,t:.7});B.splice(B.indexOf(tg),1);const d=drone();d&&B.push(d)}}}
  feed.forEach(f=>f.t-=dt);feed=feed.filter(f=>f.t>0);sparks.forEach(q=>{q.t-=dt;q.vz-=dt*5;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt});sparks=sparks.filter(q=>q.t>0&&q.z>0)}
 const text=(s_,x,y,sz,k='#fff',al='left')=>{c.font=`bold ${sz}px "Sign Mitr",system-ui`;c.textAlign=al;c.fillStyle=k;c.fillText(s_,x,y)};
 function draw(T){const gap=LOW?.09:.045;if(T-last<gap)return;const cam=Shop.cam&&Shop.cam.position;if(last>0&&cam&&(cam.z<-13||Math.abs(cam.x)>22)){return}   /* nobody near enough to watch */
  const dt=last<0?.05:Math.min(.12,T-last);last=T;if(!P)fresh();step(dt);const hz=H*.5+Math.sin(P.bob*2)*2+kick*3,K=W/2/Math.tan(FOV/2),zb=[];
  let g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#3f7fb8');g.addColorStop(.7,'#9cc7e2');g.addColorStop(1,'#dbeaf0');c.fillStyle=g;c.fillRect(0,0,W,hz+1);g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#b9bdb8');g.addColorStop(1,'#7d7a72');c.fillStyle=g;c.fillRect(0,hz,W,H-hz);
  const cw=W/NC;for(let i=0;i<NC;i++){const sx=(i+.5)*cw-W/2,a=P.a+Math.atan(sx/K),[d0,k,s_,u]=hit(P.x,P.y,a),d=d0*Math.cos(a-P.a),h=K/d*.92,f=(s_?.74:1)*(flash>0?1.08:1),z_=Math.min(.72,d*.075),q=COL[k],seam=u<.03||u>.97||(k!=3&&Math.abs(u-.5)<.012)?.62:1;zb[i]=d;const m=f*seam*(1-z_);c.fillStyle=`rgb(${q[0]*m+206*z_|0},${q[1]*m+222*z_|0},${q[2]*m+230*z_|0})`;const y=hz-h*.5;c.fillRect(i*cw,y,cw+.6,h);
   if(k==2){c.fillStyle=`rgba(94,234,212,${1-z_*.6})`;c.fillRect(i*cw,y+h*.30,cw+.6,Math.max(1,h*.05))}else if(k==3){c.fillStyle=`rgba(70,42,16,${.6-z_*.5})`;c.fillRect(i*cw,y+h*.30,cw+.6,Math.max(1,h*.03));c.fillRect(i*cw,y+h*.68,cw+.6,Math.max(1,h*.03))}else if(k==4){c.fillStyle=`rgba(30,26,24,${.75-z_*.6})`;if(((u*6)|0)%2)c.fillRect(i*cw,y+h*.80,cw+.6,h*.12)}c.fillStyle=`rgba(0,0,0,${.24-z_*.2})`;c.fillRect(i*cw,y+h*.94,cw+.6,h*.06)}
  /* drones and sparks, far ones first */
  const cs=Math.cos(P.a),sn=Math.sin(P.a),pr=(x,y)=>{const dx=x-P.x,dy=y-P.y;return[dx*cs+dy*sn,-dx*sn+dy*cs]};
  B.map(d=>[d,...pr(d.x,d.y)]).filter(q=>q[1]>.3).sort((a,b)=>b[1]-a[1]).forEach(([d,z,x])=>{const X=W/2+x/z*K,s_=K/z*.31;if(X<-s_*2||X>W+s_*2||(zb[Math.max(0,Math.min(NC-1,X/cw|0))]||0)<z)return;const Y=hz+K/z*(.02+Math.sin(d.ph)*.03),f=1-Math.min(.25,z*.03);
   c.fillStyle=`rgba(0,0,0,.35)`;c.beginPath();c.ellipse(X,hz+K/z*.44,s_*.8,s_*.16,0,0,7);c.fill();const m=(r,q,b)=>`rgb(${(r*f+(d.hot>0?90*d.hot:0))|0},${q*f|0},${b*f|0})`;
   [-1,1].forEach(q=>{c.strokeStyle=m(70,78,94);c.lineWidth=Math.max(1,s_*.12);c.beginPath();c.moveTo(X,Y);c.lineTo(X+q*s_*.95,Y-s_*.35);c.stroke();c.fillStyle=`rgba(60,72,90,.42)`;c.beginPath();c.ellipse(X+q*s_*.95,Y-s_*.42,s_*.52,s_*.10,0,0,7);c.fill()});
   c.fillStyle=m(206,212,222);c.beginPath();c.ellipse(X,Y,s_*.62,s_*.50,0,0,7);c.fill();c.fillStyle=m(70,78,94);c.beginPath();c.ellipse(X,Y+s_*.05,s_*.46,s_*.32,0,0,7);c.fill();c.fillStyle='#ff5a3c';c.beginPath();c.arc(X,Y+s_*.05,s_*.16,0,7);c.fill();c.fillStyle='#ffd9c9';c.beginPath();c.arc(X-s_*.04,Y,s_*.05,0,7);c.fill();
   if(d.h<3){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(X-s_*.6,Y-s_*.95,s_*1.2,3);c.fillStyle='#ff7a59';c.fillRect(X-s_*.6,Y-s_*.95,s_*1.2*d.h/3,3)}});
  sparks.forEach(q=>{const [z,x]=pr(q.x,q.y);if(z<.2)return;c.fillStyle=`rgba(255,${150+q.t*130|0},90,${Math.min(1,q.t*2)})`;const r=Math.max(1,K/z*.02);c.fillRect(W/2+x/z*K-r/2,hz+K/z*(.5-q.z)*.9-r/2,r,r)});
  /* the blaster: swings with the step, jumps with the shot, dips to reload */
  const bx=W*.70+Math.sin(P.bob)*5,by=H-2+Math.abs(Math.cos(P.bob))*4+(rel>0?Math.sin(Math.min(1,rel/1.5)*PI)*46:0)+kick*5;c.save();c.translate(bx,by);c.rotate(-.05-kick*.05);
  if(flash>0){c.save();c.translate(-41,-66);const G_=c.createRadialGradient(0,0,2,0,0,34);G_.addColorStop(0,'rgba(255,250,210,1)');G_.addColorStop(.35,'rgba(255,200,90,.75)');G_.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=G_;c.beginPath();c.arc(0,0,34,0,7);c.fill();c.restore()}
  const pg=(k,...p)=>{c.fillStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill()};pg('#d8a583',[8,10],[2,-16],[22,-26],[52,-6],[70,14]);pg('#2a3142',[-46,-58],[-34,-68],[44,-34],[62,6],[30,12],[-4,-18]);pg('#3c465c',[-46,-58],[-34,-68],[44,-34],[38,-24]);pg('#5eead4',[-22,-52],[-18,-55],[26,-32],[23,-28]);pg('#1a1f2b',[-50,-62],[-40,-72],[-33,-67],[-44,-56]);pg('#1f2635',[-2,-50],[4,-62],[20,-54],[17,-42]);pg('#d8a583',[-10,-12],[-2,-26],[14,-20],[12,8],[-6,14]);c.restore();
  /* cross-hair, hit mark */
  const X=W/2,Y=H/2,o=4+kick*5;c.strokeStyle='rgba(255,255,255,.92)';c.lineWidth=1.6;c.beginPath();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{c.moveTo(X+a*o,Y+b*o);c.lineTo(X+a*(o+6),Y+b*(o+6))});c.stroke();if(mark>0){c.strokeStyle='#ffd166';c.lineWidth=2;c.beginPath();[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{c.moveTo(X+a*4,Y+b*4);c.lineTo(X+a*9,Y+b*9)});c.stroke()}
  /* what a player reads */
  const mm=time/60|0,ss=String(time%60|0).padStart(2,'0');c.fillStyle='rgba(10,14,22,.62)';c.fillRect(X-46,4,92,20);text(`${mm}:${ss}`,X-38,18,12);text(String(score).padStart(4,'0'),X+40,18,12,'#ffd166','right');c.fillStyle='rgba(10,14,22,.62)';c.fillRect(8,H-24,104,16);c.fillStyle='#e5484d';c.fillRect(30,H-19,76*P.hp/100,6);text('HP',12,H-12,10,'#ffd9d9');c.fillStyle='rgba(10,14,22,.62)';c.fillRect(W-84,H-24,76,16);text(rel>0?'RELOAD':ammo+' / 90',W-14,H-12,11,rel>0?'#ffd166':'#fff','right');
  feed.forEach((f,i)=>{c.globalAlpha=Math.min(1,f.t);c.fillStyle='rgba(10,14,22,.55)';c.fillRect(W-124,8+i*17,116,14);text('.COM ▸ DRONE-'+f.n,W-118,19+i*17,9);text('+100',W-12,19+i*17,9,'#ffd166','right');c.globalAlpha=1});
  c.fillStyle='rgba(10,14,22,.55)';c.fillRect(8,8,52,52);for(let y=0;y<12;y++)for(let x=0;x<12;x++)if(at(x,y)){c.fillStyle='rgba(160,175,195,.55)';c.fillRect(10+x*4,10+y*4,4,4)}c.fillStyle='#ff5a3c';B.forEach(d=>c.fillRect(9+d.x*4,9+d.y*4,2.6,2.6));c.save();c.translate(10+P.x*4,10+P.y*4);c.rotate(P.a);c.fillStyle='#5eead4';c.beginPath();c.moveTo(4,0);c.lineTo(-2.5,2.6);c.lineTo(-2.5,-2.6);c.fill();c.restore();
  if(time>87){c.fillStyle='rgba(10,14,22,.62)';c.fillRect(X-64,H*.36-24,128,32);text(L(['รอบที่ ','ROUND '])+round,X,H*.36,22,'#ffd166','center')}t.needsUpdate=true}
 return{t,draw}})();
const dscr=(x,y,z,w,h,ry)=>plane(x,y,z,w,h,new THREE.MeshBasicMaterial({map:CLIP.t,toneMapped:false}),ry);
add(Props.screenBody(.86,.484,.44),-2.5,.76,.86);dscr(-2.5,1.2,.8815,.86,.484,0);add(Props.deskSet(),-2.56,.76,1.31);
/* ชั้นวางสินค้าซ้าย */
/* ชั้นวางหน้าร้าน: ล่าง PSU · กลาง การ์ดจอ · บน CPU/แรม พร้อมป้ายหมวด */
/* two bays per shelf (split by the upright at z -1.4): boxes fill each bay, one label per bay so the upright never cuts a label */
[[0.55,[[4,'พาวเวอร์ซัพพลาย · PSU'],[4,'พาวเวอร์ซัพพลาย · PSU']],.4,.42],[1.35,[[0,'การ์ดจอ · GPU'],[0,'การ์ดจอ · GPU']],.3,.44],[2.15,[[1,'ซีพียู · CPU'],[2,'แรม · RAM']],.3,.32]].forEach(([y,bays,h,d])=>{box(-5.72,y,-1.4,.5,.06,4.6,0xd9dce2);
 bays.forEach(([k,name],b)=>{const z0=b?-1.34:-3.69,z1=b?.89:-1.46,bw=Math.min(d,.44),n=Math.floor((z1-z0)/(bw+.07)),step=(z1-z0)/n;
  for(let i=0;i<n;i++){const m=box(-5.72,y+.03+h/2,z0+step*(i+.5),.34,h,bw,World.productMats?World.productMats(k,'+x'):World.productMat(k));if(m&&m.rotation){m.rotation.y=(Math.random()-.5)*.06;infoBox(m,k)}}
  plane(-5.43,y-.035,(z0+z1)/2,1.5,.12,new THREE.MeshBasicMaterial({map:tex(256,20,(c,w,h2)=>{c.fillStyle='#1f2937';c.fillRect(0,0,w,h2);c.fillStyle='#fde047';c.font='bold 14px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,w/2,h2/2+1)})}),Math.PI/2)})});
sign(-5.96,2.95,-1.4,3.4,.5,Math.PI/2,plate('อุปกรณ์ · COMPONENTS',66),1024,150);
/* ผนังจอขวา */
[-3.2,-1.4,.4].forEach((z,i)=>{box(5.95,1.85,z,.07,.96,1.6,0x0c0d10);dscr(5.9,1.85,z,1.5,.86,-Math.PI/2)});
table(5.35,-1.4,.9,4.4);[-2.9,-1.5,-.1].forEach(z=>showPC(5.35,.76,z,Math.PI));
sign(5.96,2.95,-1.4,3.4,.5,-Math.PI/2,text('#14181f','#fff','จอ · เครื่องโชว์',64),1024,150);
/* กระถางต้นไม้ */
[[-5.44,3.78],[5.4,2.6],[5.4,-4.3]].forEach(([x,z],i)=>{const p=Props.plant(['broad','bush','broad'][i],['stone','clay','dark'][i],i?1.35:1.18);scene.add(p);p.position.set(x,.005,z)});
/* เคาน์เตอร์ */
box(2.4,.5,1.75,3.2,1,.7,0x242936);box(2.4,1.04,1.75,3.4,.08,.86,World.mats.counter);box(2.4,.5,1.39,3,.08,.02,new THREE.MeshBasicMaterial({color:0x4fd1c5}),scene,false);
sign(2.4,.72,1.385,2.2,.32,Math.PI,plate('เคาน์เตอร์ · COUNTER',70),1024,150);
/* what the customer sees of the till: what is on the bill, and how to pay */{const t=Props.screenBody(.56,.34,.24);t.rotation.y=Math.PI;add(t,3.35,1.08,1.79);const F_='"Sign Mitr",system-ui';sign(3.35,1.32,1.7685,.56,.34,Math.PI,(c,w,h)=>{const T_=(t,x,y,z,k,al='left',b=500)=>{c.font=`${b} ${z}px ${F_}`;c.fillStyle=k;c.textAlign=al;c.fillText(t,x,y)},R_=(x,y,a,b,k,q=10)=>{c.fillStyle=k;c.beginPath();c.moveTo(x+q,y);c.arcTo(x+a,y,x+a,y+b,q);c.arcTo(x+a,y+b,x,y+b,q);c.arcTo(x,y+b,x,y,q);c.arcTo(x,y,x+a,y,q);c.fill()};
 c.textBaseline='middle';c.fillStyle='#f4efe4';c.fillRect(0,0,w,h);c.fillStyle='#1f5c45';c.fillRect(0,0,w,64);T_('.COM',24,34,36,'#fff','left',700);T_('รายการของคุณ · YOUR BILL',w-24,34,24,'#d6ebdf','right');
 [['การ์ดจอ XG-7800','16 GB','18,900'],['แรม DDR5 6000','32 GB','3,490'],['SSD NV-4000','1 TB','2,290'],['ค่าประกอบ · Build','','ฟรี']].forEach(([a,b,p],i)=>{const y=100+i*50;if(i%2==0){c.fillStyle='#eae2d1';c.fillRect(0,y-25,w,50)}T_(a,24,y,25,'#33302a');T_(b,372,y,21,'#8b8371');T_(p,w-24,y,26,i==3?'#1f7a4c':'#33302a','right',600)});
 R_(16,288,w-32,58,'#23352d');T_('รวม · TOTAL',36,318,25,'#cfe3d8');T_('฿24,680',w-36,318,38,'#ffd97a','right',700);
 [['เงินสด · CASH','#e3d9c4','#33302a'],['QR พร้อมจ่าย','#2f8a5a','#fff'],['บัตร · CARD','#e3d9c4','#33302a']].forEach(([t,k,f],i)=>{const a=(w-32-20)/3,x=16+i*(a+10);R_(x,356,a,50,k);T_(t,x+a/2,382,21,f,'center',600)})},688,418)}


/* ---------- คน ---------- */
const pick=a=>a[(Math.random()*a.length)|0];
/* NPC roles (low-poly cast): weight, gender (null = either). Each sets outfit colours and extra pieces that figure() draws */
const ROLES=[['city',9,null],['casual',3,null],['stuM',2,false],['stuF',2,true],['teacher',1.2,null],['office',1.5,null],['vendor',1,null],['doctor',1,null],['police',.8,null],['elder',1.5,null],['kid',1,null],['worker',.8,false],['chef',.6,null],['athlete',.8,null],['gang',.8,null],['witch',.25,true],['mystery',.25,null],['soldier',.6,null],['business',1,null],['merchant',.8,null],['villager',1,null],['elf',.35,null],['angel',.3,null],['demon',.3,null],['anime',1.2,null],['maid',.5,true],['princess',.3,true],['pet',.6,null]];
function role(k){const opts=ROLES.filter(r=>r[2]==null||r[2]==k.female);let t=Math.random()*opts.reduce((a,r)=>a+r[1],0),R=opts[0];for(const r of opts)if((t-=r[1])<=0){R=r;break}
 k.role=R[0];const set=o=>Object.assign(k,o);
 switch(k.role){
 case 'city':if(k.female){const sk=Math.random()<.5,ft=pick(['heels','heels','ankle','tall','flat']);set({shirt:pick([0x1e2a4a,0xe8a9a0,0x8fb8d8,0xd9d4cc,0x2f6f8f,0x1a1a1a,0xc9a5c9]),style:pick([6,6,4,5]),print:pick([0,0,1,2,3]),
   skirt:sk?'pencil':false,pants:sk?pick([0x6b1f2a,0x4a3a30,0x1c1c22,0x2b3346]):pick([0x4a6fa5,0x3b5a8a,0x2c3e66]),tights:sk&&Math.random()<.7?pick([0x1a1416,0x2a2024]):0,
   coat:Math.random()<.25?pick([0x4b4f57,0x6b5a4a,0x2b2f3a]):0,jacket:1,feet:ft,shoe:ft=='flat'?0x15151a:pick([0x1a1416,0x6b4a2e,0x8a6a4a,0x4a2b2b]),
   handbag:Math.random()<.45?pick([0x15151a,0x5a3a2a,0x7a2e2e]):0,hs:pick([4,4,2,3,3]),acc:.6,acc2:.3})}
  else set({shirt:pick([0xf4f4f4,0x8fb8d8,0xc9b29a,0x5b4636,0x1e2a4a,0xe0d6c8]),style:pick([6,6,4]),print:pick([0,1,1,2,0]),pants:pick([0x4a4f5a,0x2b2f38,0x5b4636,0xd8d4cc,0x3a3f4a]),
   coat:Math.random()<.6?pick([0x4b4f57,0x3a3330,0x5a4a3a,0x2b2f3a,0x6d717a,0x1c1d22]):0,jacket:1,shoe:pick([0x3a2a1e,0x6b4a2e,0x111111,0x8a5a32]),beard:Math.random()<.35,hs:pick([0,0,5]),acc:.6,acc2:.3});break;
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
/* a basketball top: side panels, trim, number on the chest and a big one on the back */
const jerseyTex=k=>ctex(512,256,(x,w,h)=>{const b=k.shirt,tr=k.trim||'#ffffff';x.fillStyle=css(b);x.fillRect(0,0,w,h);[w*.25,w*.75].forEach(X=>{x.fillStyle=shade(b,-.35);x.fillRect(X-22,0,44,h);x.fillStyle=tr;x.fillRect(X-25,0,5,h);x.fillRect(X+20,0,5,h)});x.textAlign='center';x.textBaseline='middle';x.fillStyle=tr;x.font='900 26px "Sign Mitr",Kanit,sans-serif';x.fillText(k.club||'',w/2,64);x.font='900 74px "Sign Mitr",Kanit,sans-serif';x.fillText(k.num||'',w/2,120);[0,w].forEach(X=>{x.font='900 108px "Sign Mitr",Kanit,sans-serif';x.fillText(k.num||'',X,122)});x.fillStyle=tr;x.fillRect(0,h-12,w,6);noise(x,w,h,.04)},1);
function shirtTex(k){if(k.jersey)return jerseyTex(k);return ctex(256,128,(x,w,h)=>{const b=k.shirt;x.fillStyle=css(b);x.fillRect(0,0,w,h);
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
function faceTex(k,closed,mood='smile'){return ctex(512,256,(x)=>{x.scale(2,2);const w=256,h=128;x.fillStyle=css(k.skin);x.fillRect(0,0,w,h);
 const g=x.createRadialGradient(64,70,4,64,70,70);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(0,0,0,.08)');x.fillStyle=g;x.fillRect(0,0,w,h);
 const cx=64,ey=60;x.fillStyle=k.lines?'rgba(200,90,80,.2)':'rgba(255,110,120,.4)';[-21,21].forEach(d=>{x.beginPath();x.ellipse(cx+d,ey+16,7.5,4.2,0,0,7);x.fill()});
 const iris=k.iris||(k.iris=pick(['#2f7fd1','#3b9b6a','#8a5a2b','#6b4fb3','#b0562f','#3a2418']));
 if(k.lines){const ln=(a,b,c,d,e,f)=>{x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c,d,e,f);x.stroke()};x.lineCap='round';x.strokeStyle='rgba(92,48,30,.36)';x.lineWidth=1.1;[[-19,15],[-23,13],[-27,10]].forEach(([y,q])=>ln(cx-q,ey+y,cx,ey+y-2.5,cx+q,ey+y));
  [-1,1].forEach(g=>{const e=cx+g*13;ln(e-g*7,ey+11,e,ey+14.5,e+g*7,ey+10.5);ln(e+g*9,ey+1,e+g*12,ey,e+g*14.5,ey-2.5);ln(e+g*9,ey+4,e+g*12.5,ey+4.5,e+g*15,ey+4);ln(cx+g*7,ey+11,cx+g*11,ey+15,cx+g*11,ey+22)})}
 if(k.stub){x.fillStyle='rgba(120,118,115,.5)';for(let i=0;i<150;i++){const a=(i*.618%1)*2-1,b=(i*.414%1),q=ey+15+b*15;if(Math.abs(a)*24<8&&q<ey+21)continue;x.fillRect(cx+a*24,q,.9,1.3)}}
 const bu={surprised:-4,happy:-1.5,scared:-4.5,touched:-2,hope:-2.5,tired:1.5,asleep:1}[mood]||0,bt={annoyed:4,sad:-3.5,scared:-4,touched:-3.5,hope:-2.5,tired:-2,asleep:-1}[mood]||0,arc=mood=='happy'||mood=='touched',ry=mood=='scared'?9.2:mood=='hope'?8.8:8.2;   /* brow lift; tilt >0 frowns toward the nose */
 x.strokeStyle=shade(k.hair,-.2);x.lineWidth=2.2;x.lineCap='round';[-1,1].forEach(sg=>{x.beginPath();x.moveTo(cx+sg*6,ey-12+bu+bt);x.quadraticCurveTo(cx+sg*13,ey-15.5+bu,cx+sg*20,ey-11.5+bu-bt*.6);x.stroke()});
 [-1,1].forEach(sg=>{const ex=cx+sg*13;
  if(arc){if(mood=='touched'){x.fillStyle='#9fd6f5';x.beginPath();x.ellipse(ex+sg*4,ey+9.5,1.7,2.9,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(ex+sg*4-.8,ey+8.4,.9,1.3)}x.strokeStyle='#241611';x.lineWidth=2.6;x.beginPath();x.moveTo(ex-6.5,ey+3);x.quadraticCurveTo(ex,ey-6,ex+6.5,ey+3);x.stroke();return}
  if(!closed){x.save();x.beginPath();x.ellipse(ex,ey+1,6.6,ry,0,0,7);x.fillStyle='#fff';x.fill();x.clip();
   const ig=x.createLinearGradient(0,ey-7,0,ey+9);ig.addColorStop(0,'#160e12');ig.addColorStop(.45,iris);ig.addColorStop(1,'#eaf6ff');x.fillStyle=ig;x.beginPath();if(mood=='scared')x.ellipse(ex,ey+1.4,3.5,4.4,0,0,7);else x.ellipse(ex,ey+1.8,5.4,7,0,0,7);x.fill();
   x.fillStyle='#120b08';x.beginPath();x.ellipse(ex,ey+1.6,2.4,3.4,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+2.2,ey-2.2,2.2,0,7);x.fill();x.beginPath();x.arc(ex-2,ey+4.6,mood=='hope'?1.7:1.1,0,7);x.fill();if(mood=='tired'){x.fillStyle=css(k.skin);x.fillRect(ex-8,ey-9,16,8.2);x.fillStyle='rgba(60,30,20,.16)';x.fillRect(ex-8,ey-9,16,8.2)}x.restore()}
  /* upper lash line (also the closed-eye curve when blinking) */
  x.strokeStyle='#241611';x.lineWidth=k.female?2.8:2.2;x.beginPath();if(mood=='tired'&&!closed){x.moveTo(ex-7,ey-.2);x.quadraticCurveTo(ex,ey-1.6,ex+7,ey+.4)}else{x.moveTo(ex-7,ey+(closed?1:-3));x.quadraticCurveTo(ex,ey+(closed?4:-1.8-ry),ex+7,ey+(closed?1:-3))}x.stroke();
  if(k.female){x.lineWidth=1.6;x.beginPath();x.moveTo(ex+sg*6.4,ey+(closed?1.5:-3.6));x.lineTo(ex+sg*9.6,ey+(closed?0:-6));x.stroke()}});
 x.strokeStyle=shade(k.skin,-.28);x.lineWidth=1.3;x.beginPath();x.moveTo(cx-1,ey+12);x.lineTo(cx+1.2,ey+12.6);x.stroke();
 x.strokeStyle=k.female?'#c2416b':'#8a3b3b';x.lineWidth=2;x.fillStyle='#fff';x.beginPath();const my=ey+17.5;
 if(mood=='neutral'){x.moveTo(cx-4.5,my+.5);x.quadraticCurveTo(cx,my+1.8,cx+4.5,my+.5);x.stroke()}
 else if(mood=='surprised'){x.fillStyle='#5a2430';x.ellipse(cx,my+1.5,3,4,0,0,7);x.fill();x.stroke()}
 else if(mood=='tired'){x.moveTo(cx-4.5,my+1.6);x.quadraticCurveTo(cx,my+.2,cx+4.5,my+1.8);x.stroke()}
 else if(mood=='asleep'){x.fillStyle='#5a2430';x.ellipse(cx,my+1,1.9,1.5,0,0,7);x.fill();x.stroke()}
 else if(mood=='scared'){x.moveTo(cx-6,my+3);[[-4,.4],[-2,2.6],[0,.4],[2,2.6],[4,.4],[6,3]].forEach(([a,b])=>x.lineTo(cx+a,my+b));x.stroke()}
 else if(mood=='touched'||mood=='hope'){x.moveTo(cx-5,my-.2);x.quadraticCurveTo(cx,my+4,cx+5,my-.2);x.stroke()}
 else if(mood=='annoyed'||mood=='sad'){x.moveTo(cx-5,my+2.5);x.quadraticCurveTo(cx,my-1.5,cx+5,my+2.5);x.stroke()}
 else if(mood=='happy'){x.fillStyle='#5a2430';x.moveTo(cx-7,my-.5);x.quadraticCurveTo(cx,my+1,cx+7,my-.5);x.quadraticCurveTo(cx,my+10,cx-7,my-.5);x.fill();x.stroke()}
 else{x.moveTo(cx-5.5,my);x.quadraticCurveTo(cx,my+1.5,cx+5.5,my);x.quadraticCurveTo(cx,my+7,cx-5.5,my);x.fill();x.stroke()}})}
const NPCM=new Set();let glowK=-1;
function npcGlow(k){k=Math.round(Math.min(1,Math.max(0,k))*20)/20;if(k===glowK)return;glowK=k;NPCM.forEach(m=>applyGlow(m,k))}
function applyGlow(m,k){const a=.34*k;if(m.map){m.emissiveMap=m.map;m.emissive.setRGB(a,a,a)}else m.emissive.copy(m.color).multiplyScalar(a);m.needsUpdate=m.userData.glowMap!==!!m.map;m.userData.glowMap=!!m.map}
/* a felt hat in one piece, wide at the brim and falling over backwards: height, how far back, radius. (A cone set on a dome showed the seam) */
let SANTA=null;const santaG=()=>{if(SANTA)return SANTA;const R=[[.07,0,.200],[.13,0,.199],[.185,-.004,.182],[.24,-.018,.153],[.29,-.045,.121],[.333,-.083,.090],[.364,-.128,.062],[.380,-.176,.040],[.379,-.222,.022]],n=20,P=[],I=[];R.forEach(([y,z,r],i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ty=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;for(let j=0;j<=n;j++){const t=j/n*Math.PI*2,c=Math.cos(t)*r,q=Math.sin(t)*r;P.push(q,y-c*tz,z+c*ty)}if(i)for(let j=0;j<n;j++){const k=(i-1)*(n+1)+j;I.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(P.length/3*2,2));g.setIndex(I);g.computeVertexNormals();
 /* the seam of the ring: same normal on both ends */const N=g.attributes.normal;for(let i=0;i<R.length;i++){const a=i*(n+1),b=a+n,v=[0,1,2].map(q=>N.array[a*3+q]+N.array[b*3+q]),l=Math.hypot(...v)||1;[a,b].forEach(k=>N.setXYZ(k,v[0]/l,v[1]/l,v[2]/l))}g.userData.shared=1;return SANTA=g};
function figure(k){if(k&&typeof k.skin=='number'&&!k.hero){const c=new THREE.Color(k.skin).lerp(new THREE.Color(0xfff0e6),.42);k=Object.assign({},k,{skin:c.getHex()})}   /* lighter, fairer skin tones for every NPC (face texture uses the same value) */
k=Object.assign({style:0,print:0,shoe:0xffffff,acc:1,acc2:1,bag:0x334155},k);if(k.coat&&k.acc2>.7)k.acc2=.5;   /* a backpack's straps cut through a coat */
 const HQ=!(window.Settings&&Settings.st&&Settings.st.q=='low');   /* smoother bodies unless the player picked Low quality */
 {let hm=null;try{hm=!k.noModel&&typeof Hum!='undefined'&&Hum.make(k)}catch(e){console.warn('human make',e)}if(hm)return hm}
 if(k.hs==null)k.hs=k.female?pick([2,3,4,0]):pick([0,1,5,0,1]);if(k.skirt==null)k.skirt=k.female&&Math.random()<.4;if(window.Look&&Look.fest&&!k.plain&&!k.hat&&!k.hero&&!k.animal&&!k.ears&&!k.horns&&!k.halo&&!k.crown&&!k.jersey&&Math.random()<.32){k.hat='santa';k.hatC=0xc62632}if(k.hat&&k.hs==1)k.hs=0;
 /* body, clothes and hair: folk.js, one skin over a real skeleton. Below: rigid extras hung on the head and chest bones */
 const open=faceTex(k,false),closed=faceTex(k,true),F=Folk.build(k,{shirt:shirtTex(k),face:open},HQ),{g,legs,knees,arms,head,hips,fm}=F,body=F.back;
 const skin=mt(k.skin,{roughness:.58}),hair=mt(k.hair,{roughness:.8});
 const mesh=(geo,m,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=!HQ;return add(o,x,y,z,par)};
 const ball=(r,m,x,y,z,par,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,HQ?16:10,HQ?12:7),m,x,y,z,par);o.scale.set(sx,sy,sz);return o};
 if(k.cane){const c=F.cane=new THREE.Group();c.position.set(-.012,-.07,.01);F.hands[1].add(c);mesh(new THREE.CylinderGeometry(.011,.009,.76,8),mt(0x5a3a22),0,-.36,0,c);const hk=mesh(new THREE.TorusGeometry(.035,.011,7,12,Math.PI),mt(0x5a3a22),0,.02,.035,c);hk.rotation.y=Math.PI/2}
 if(k.hat){const hc=mt(k.hatC||0xf8f8f8,{roughness:.8}),dome=(r,y,f=.5)=>mesh(new THREE.SphereGeometry(r*.92,HQ?22:10,HQ?10:5,0,Math.PI*2,0,Math.PI*f),hc,0,y,0,head),disc=(r,y,z=0)=>mesh(new THREE.CylinderGeometry(r*.9,r*.92,.014,HQ?24:10),hc,0,y,z,head);
  if(k.hat=='police'){mesh(new THREE.CylinderGeometry(.19,.178,.09,24),hc,0,.16,0,head);disc(.235,.22,.01);const b=disc(.14,.1,.15);b.scale.z=.7;b.rotation.x=.18;mesh(new THREE.BoxGeometry(.05,.05,.01),mt(0xd4af37,{metalness:.7,roughness:.3}),0,.17,.2,head)}
  else if(k.hat=='santa'){mesh(santaG(),hc,0,0,0,head);const w=mt(0xf7f5f0,{roughness:.95}),rm=mesh(new THREE.TorusGeometry(.19,.034,10,24),w,0,.085,0,head);rm.rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.046,12,9),w,0,.375,-.235,head)}
  else if(k.hat=='hard'){dome(.222,.03).scale.y=.9;disc(.26,.04,.03)}
  else if(k.hat=='chef'){mesh(new THREE.CylinderGeometry(.165,.172,.24,24),hc,0,.28,0,head);ball(.195,hc,0,.4,0,head,1,.55,1)}
  else if(k.hat=='witch'){disc(.36,.12);const c=mesh(new THREE.ConeGeometry(.2,.5,10),hc,0,.38,-.02,head);c.rotation.x=-.18}
  else if(k.hat=='kid'){dome(.215,.03);disc(.28,.06)}
  else if(k.hat=='bandana'){dome(.212,.04,.42);mesh(new THREE.ConeGeometry(.05,.12,4),hc,0,-.02,-.2,head).rotation.x=-2.2}
  else if(k.hat=='cap'){dome(.212,.03,.42);const b=disc(.15,.06,.17);b.scale.z=.85;b.rotation.x=.14}
  else if(k.hat=='nurse'){mesh(new THREE.BoxGeometry(.18,.06,.1),hc,0,.225,.05,head)}
  else if(k.hat=='helmet'){dome(.235,.05,.5);disc(.25,.05);mesh(new THREE.BoxGeometry(.22,.045,.05),mt(0x1a1a1a),0,.16,.18,head)}
  else if(k.hat=='straw'){disc(.34,.1);dome(.19,.08,.5)}
  else if(k.hat=='flat'){dome(.212,.04,.4);const b=disc(.14,.07,.16);b.scale.z=.8;b.rotation.x=.25}
  else if(k.hat=='hood'){mesh(new THREE.SphereGeometry(.24,10,7,Math.PI/2+.75,Math.PI*2-1.5,0,Math.PI*.78),mt(k.hatC,{roughness:.9,side:THREE.DoubleSide}),0,.01,-.01,head);[-1,1].forEach(sg=>{const e=mesh(new THREE.ConeGeometry(.06,.12,4),hc,sg*.13,.22,-.02,head);e.rotation.z=-sg*.35})}}
 if(k.shades){const sm=mt(0x0b0b0b,{roughness:.2});[-1,1].forEach(sg=>mesh(new THREE.BoxGeometry(.085,.05,.02),sm,sg*.063,.012,.178,head));mesh(new THREE.BoxGeometry(.05,.012,.015),sm,0,.025,.182,head)}
 if(k.ears=='elf')[-1,1].forEach(sg=>{const e=mesh(new THREE.ConeGeometry(.035,.15,4),skin,sg*.205,.035,-.01,head);e.rotation.z=-sg*1.15});
 if(k.horns)[-1,1].forEach(sg=>{const h=mesh(new THREE.ConeGeometry(.035,.14,5),mt(0x2a2030),sg*.1,.21,.03,head);h.rotation.z=-sg*.45});
 if(k.halo){const h=mesh(new THREE.TorusGeometry(.13,.015,5,14),mt(0xffd84a),0,.27,-.02,head);h.rotation.x=Math.PI/2}
 if(k.crown){const gd=mt(0xf2c230,{roughness:.4});mesh(new THREE.CylinderGeometry(.1,.1,.05,8,1,true),gd,0,.21,0,head);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;mesh(new THREE.ConeGeometry(.024,.06,4),gd,Math.sin(a)*.1,.26,Math.cos(a)*.1,head)}}
 if(k.band){const b=mesh(new THREE.BoxGeometry(.3,.035,.05),mt(0xffffff),0,.2,.05,head);b.rotation.x=-.45}
 if(k.animal){const fm2=mt(k.fur);if(k.animal=='cat')[-1,1].forEach(sg=>{const e=mesh(new THREE.ConeGeometry(.06,.12,4),fm2,sg*.12,.2,0,head);e.rotation.z=-sg*.3});
  else if(k.animal=='dog')[-1,1].forEach(sg=>{const e=ball(.06,mt(shadeHex(k.fur,-.3)),sg*.19,.04,-.01,head,.5,1.5,.9);e.rotation.z=sg*.3});
  else [-1,1].forEach(sg=>ball(.055,fm2,sg*.14,.19,0,head,1,1,.6));
  const tl=ball(.06,fm2,0,-.06,-.17,hips,1,1,k.animal=='cat'?3.2:1.6);tl.rotation.x=-.7}
 if(k.wings)[-1,1].forEach(sg=>{const w=mesh(new THREE.ConeGeometry(.17,.5,4),mt(k.wings),sg*.2,.6,-.2,body);w.rotation.set(.35,0,-sg*.7);w.scale.z=.22});
 /* ---- ของประดับแบบสุ่ม ---- */
 if(k.acc<.22){const cp=mt(pick([0x111827,0xdc2626,0x2563eb,0xf59e0b]),{roughness:.7});mesh(new THREE.SphereGeometry(.193,24,9,0,Math.PI*2,0,Math.PI*.46),cp,0,.024,-.004,head);const brim=mesh(new THREE.CylinderGeometry(.128,.134,.012,24),cp,0,.066,.158,head);brim.scale.z=.85;brim.rotation.x=.14}
 else if(k.acc<.42){const fr=mt(0x111111,{metalness:.5,roughness:.3}),gl=new THREE.MeshStandardMaterial({color:0xbfe3ff,transparent:true,opacity:.25,metalness:.6,roughness:.05});[-.063,.063].forEach(x=>{mesh(new THREE.TorusGeometry(.049,.0055,6,24),fr,x,.013,.178,head);mesh(new THREE.CircleGeometry(.047,20),gl,x,.013,.179,head)});mesh(new THREE.BoxGeometry(.03,.006,.006),fr,0,.022,.182,head)}
 else if(k.acc<.52){const hp=mt(0x1f2937,{roughness:.35,metalness:.2});const band=mesh(new THREE.TorusGeometry(.215,.017,8,28,Math.PI),hp,0,.02,0,head);[-.2,.2].forEach(x=>mesh(new THREE.CylinderGeometry(.065,.065,.06,18),hp,x,0,0,head).rotation.z=Math.PI/2)}
 if(k.acc2>.7){const bm=mt(k.bag,{roughness:.9});const bp=mesh(new THREE.BoxGeometry(.3,.36,.14),bm,0,.36,-.21,body);ball(.15,bm,0,.52,-.21,body,1,.35,.47);mesh(new THREE.BoxGeometry(.18,.12,.05),mt(shadeHex(k.bag,-.25)),0,.26,-.29,body);}
 const joints=[];g.traverse(o=>o.isMesh||joints.push(o));if(!k.noPack)joints.forEach(packVC);joints.forEach(j=>bake(j,1));
 g.scale.setScalar(k.h);g.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial&&!o.material.userData.npcShared){NPCM.add(o.material);if(glowK>0)applyGlow(o.material,glowK)}});return Object.assign(F,{k,skirt:k.skirt?(k.skirt=='pencil'?'pencil':'flare'):false,face:{m:fm,open,closed,o0:open,c0:closed,k}})}
const shadeHex=(c,f)=>parseInt(shade(c,f).slice(1),16);
/* ท่าทางแบบนุ่มนวล: ผสมเดิน/ยืน, หายใจ, มองไปมา, กะพริบตา */
const lerp=(a,b,t)=>a+(b-a)*t;
const _lodV=new THREE.Vector3();
const _v3=new THREE.Vector3();
function setMood(f,mood){const F=f.face;if(!F||!F.k)return;if(F.open!==F.o0){F.open.dispose();F.closed.dispose()}
 if(mood=='smile'){F.open=F.o0;F.closed=F.c0}else{F.open=faceTex(F.k,false,mood);F.closed=mood=='happy'||mood=='touched'?F.open:faceTex(F.k,true,mood);if(mood=='asleep'){F.open.dispose();F.open=F.closed}}F.m.map=F.open;if(F.m.emissiveMap)F.m.emissiveMap=F.open;F.m.needsUpdate=true}
function anim(p,dt,moving,o={}){if(unseen(p))return;if(p.f.hero){if(typeof Hero!='undefined')Hero.anim(p,dt,moving,o);return}if(p.f.lod&&(p.lodT=(p.lodT||Math.random()*.5)-dt)<=0){p.lodT=.5;const hi=p.f.g.getWorldPosition(_lodV).distanceTo(camera.position)<(Settings.st.q=='high'?7.5:Settings.st.q=='low'?0:4.5);if(hi!==p.f.hi){p.f.hi=hi;p.f.lod.forEach(([m,lo,h])=>m.geometry=hi?h:lo)}}   /* detailed bodies only near the camera */if(p.f.model){try{return Hum.anim(p,dt,moving,o)}catch(e){console.warn('human anim',e);const old=p.f;p.f=figure(Object.assign({},p.look||randomLook(),{noModel:1}));p.f.g.position.copy(old.g.position);p.f.g.rotation.copy(old.g.rotation);scene.remove(old.g);scene.add(p.f.g);return}}const f=p.f,g=f.g;if(p.seed==null)p.seed=Math.random()*10;
 p.wb=lerp(p.wb||0,moving?1:0,Math.min(1,dt*5));const w=p.wb;
 const bl=(n,t,r)=>{p[n]=lerp(p[n]||0,t?1:0,Math.min(1,dt*r));return p[n]};
 /* standing about: every few seconds pick another natural pose */
 if(moving||o.carry||o.type)p.act=null;else if((p.at=(p.at==null?2+Math.random()*5:p.at)-dt)<0){p.at=4+Math.random()*6;p.act=Math.random()<.35?null:Folk.IDLE[(Math.random()*(f.k&&f.k.role=='kid'?3:Folk.IDLE.length))|0];if(f.skirt&&p.act=='pocket')p.act='back'}
 const cyaw=Folk.move(p,f,dt,{w,run:bl('_rn',o.run&&w>.3,6),crouch:bl('_cr',o.crouch,9),air:bl('_ai',o.air,12),v:p.v||p.speed||1.2,carry:o.carry,cheer:o.cheer,wave:o.wave,type:o.type,talk:o.talk||p.kind=='cust'&&p.ready&&!moving&&Math.sin(p.t*.45+p.seed)>.25,act:p.act});
 let hy=0,hx=-.04*w;if(!moving){hy=Math.sin(p.t*.45+p.seed)*.35+Math.sin(p.t*1.3+p.seed*2)*.08;hx=Math.sin(p.t*.7+p.seed)*.06}
 /* glances: walkers peek at shop windows now and then, idlers look around (even over a shoulder); anyone close turns to look at the player */
 p.gl=(p.gl==null?Math.random()*4:p.gl)-dt;if(p.gl<0){p.gl=moving?2.5+Math.random()*4:1.5+Math.random()*3;const r=Math.random();p.gy=moving?(r<.55?0:(Math.random()<.5?-1:1)*(.45+Math.random()*.35)):(r<.3?0:r<.8?(Math.random()<.5?-1:1)*(.4+Math.random()*.5):(Math.random()<.5?-1:1)*1.15);p.glT=moving?.9+Math.random()*.8:9}
 if(p.gy){hy+=p.gy;p.glT-=dt;if(p.glT<0)p.gy=0}
 const gp=f.g.getWorldPosition(_v3),cdx=camera.position.x-gp.x,cdz=camera.position.z-gp.z,cd=Math.hypot(cdx,cdz);let near=false;
 if(cd<3.4&&cd>.3&&!f.g.parent.isBone){const a=Math.atan2(Math.sin(Math.atan2(cdx,cdz)-f.g.rotation.y),Math.cos(Math.atan2(cdx,cdz)-f.g.rotation.y));if(Math.abs(a)<1.9){hy=Math.max(-1.15,Math.min(1.15,a));hx=-.08;near=true}}
 p.twist=lerp(p.twist||0,Math.abs(hy)>.6&&!moving?hy*.38:0,Math.min(1,dt*2));if(p.act=='phone'&&!moving&&!near){hy*=.25;hx=.34}else if(p.act=='watch'&&!moving&&!near){hy=-.3;hx=.32}   /* looking behind: twist the shoulders too */
 hy=Math.max(-1.2,Math.min(1.2,hy));if(o.look!=null)hy=o.look;
 p.mt=(p.mt==null?Math.random()*5:p.mt)-dt;let mood=p.mood||'smile';
 if(near&&cd<1.1&&p.mood!='surprised'&&!p.shock){p.shock=1;mood='surprised';p.mt=1.4}else if(cd>1.6)p.shock=0;
 if(p.mt<0){p.mt=4+Math.random()*7;mood=near?(Math.random()<.6?'happy':'smile'):p.mad?'annoyed':['smile','smile','neutral','neutral','happy','neutral'][(Math.random()*6)|0]}
 if(mood!=(p.mood||'smile'))setMood(f,p.mood=mood);
 {const q=Math.min(1,dt*3.5),lx=f.body.rotation.x+f.chest.rotation.x;p.hy=lerp(p.hy||0,hy,q);p.hxx=lerp(p.hxx||0,hx,q);const yy=p.hy-cyaw;f.neck.rotation.set(p.hxx*.4-lx*.45,yy*.4,-f.chest.rotation.z*.4);f.head.rotation.set(p.hxx*.6-lx*.45,yy*.6,Math.sin(p.t*.6+p.seed)*.03*(1-w)+p.hy*.05)}
 p.bl=(p.bl==null?1+Math.random()*3:p.bl)-dt;const want=p.bl<0?f.face.closed:f.face.open;if(f.face.m.map!==want){f.face.m.map=want;f.face.m.needsUpdate=true}if(p.bl<-.13)p.bl=1.8+Math.random()*3.5}
/* ---------- ระบบลูกค้า ---------- */
const people=[],SLOTS=[[1.55,.7],[.15,.25],[-1.15,-.55]],ENTER=[[-.4,-5.9],[-.4,-4.1]],EXIT=[[.4,-4.1],[.4,-5.9]];   /* the door has two lanes, keep right: those who come in and those who go out never need the same spot */
/* traffic leaving by one tunnel rests in the dark before it returns: gaps of random length, longer at night */
const restTime=()=>{const h=s.clock%24;return RR(1,8)*(h>=20||h<6?2.5:1)};
function tunnelWait(c,all,dir,dt){if(!(c.wait>0))return false;c.g.visible=c.wait-dt<=0;c.wait-=dt;if(c.wait<=0&&all.some(o=>o!==c&&!(o.wait>0)&&(o.d||Math.sign(o.v))===dir&&Math.abs(o.g.position.x-c.g.position.x)<9))c.wait=1;return c.wait>0}
/* people come from, and go back to, a real place on their side of the street (a shop door, or an alley: not Soi 1 with the MFC stall nor Soi 8, the way into the park), one the camera is not looking at when there is a choice */
const frus=new THREE.Frustum(),frM=new THREE.Matrix4();
const seen=(x,z)=>{frus.setFromProjectionMatrix(frM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));return Math.hypot(camera.position.x-x,camera.position.z-z)<30&&frus.containsPoint(new THREE.Vector3(x,1,z))};
/* way: 1 = the lane for going in there, -1 = for coming out; people keep right in every door */
function port(opp,x0,lo,hi,way=1){const all=[...ALLEYS.slice(1,-1).filter(a=>!people.some(p=>p.kind=='soi'&&p.f.g.position.x>a.x0-.5&&p.f.g.position.x<a.x1+.5)).map(a=>({x:(a.x0+a.x1)/2-.15-a.dir*way*.4,z:a.zA+a.dir*3.4})),...ZONES.map(z=>({x:z.x+z.face*way*.36,z:z.fz-z.face*.9}))].filter(p=>p.z<-11===opp),
  near=all.filter(p=>Math.abs(p.x-x0)>=lo&&Math.abs(p.x-x0)<=hi),l=near.length?near:all,hid=l.filter(p=>!seen(p.x,p.z)),q=hid.length?hid:l;return q[(Math.random()*q.length)|0]}
const layer=()=>$('bubbles');
function spawn(kind,x,z,look){look=look||randomLook();const f=figure(look),p={kind,f,look,path:[],t:Math.random()*9,speed:1.25+Math.random()*.35,bubble:null,text:'',done:null,face:null,hold:0,gone:false,box:null};f.g.position.set(x,0,z);scene.add(f.g);if(typeof Ahead!='undefined')Ahead.ask([f.g],scene,camera);people.push(p);return p}
function remove(p){p.gone=true;if(typeof Acts!='undefined')Acts.stop(p);if(p.f.free)p.f.free();const F=p.f.face;if(F&&F.o0){[F.o0,F.c0,F.open,F.closed].forEach(x=>x&&x.dispose&&x.dispose())}scene.remove(p.f.g);p.f.g.traverse(o=>{if(o.material)NPCM.delete(o.material)});if(!p.f.model)p.f.g.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>{if(NPCVC.includes(m)||PACK.includes(m))return;if(m.map)m.map.dispose();m.dispose()})});else p.f.mixer.stopAllAction();if(p.bubble)p.bubble.remove();people.splice(people.indexOf(p),1)}
/* people walk the route Nav finds round real objects */
const go=(p,path,done)=>{const g=p.f&&p.f.g;p.path=g?Nav.trip([g.position.x,g.position.z],path):path.map(a=>a.slice());p.done=done||null;p.face=null};
const side=()=>Math.random()<.5?-1:1;
const queue=()=>people.filter(p=>p.kind=='cust');
function arrive(){if(!s.open){toast('🔒 '+L(['ร้านปิดอยู่ — เปิดร้านก่อนถึงจะมีลูกค้า','The shop is closed — open it to get customers']));return false}const q=queue();if(q.length>=SLOTS.length)return false;const cu=K.customer(s.money,q.map(p=>p.cu.name[0])),look=cu.look||randomLook(cu.female),from=firstCust?port(false,0,0,10,-1):port(false,side()*16,0,8,-1),sg=Math.sign(from.x),p=spawn('cust',from.x,from.z,look);firstCust=false;cu.limit=cu.limit||Math.round((300+Math.random()*180)/30)*30;p.cu=cu;p.look=look;p.ready=false;const slot=SLOTS[q.length];
 go(p,[[from.x,-6.3],[sg*1.2,-6.1],...ENTER,slot],()=>{p.ready=true;p.face=0;p.pat=p.patMax=110+Math.random()*80;chime();if(s.started){say([`${cu.name[0]}เข้าร้านแล้ว! คลิกที่ลูกค้าเพื่อคุย`,`${cu.name[1]} is waiting — click to talk`]);toast(L([`🔔 ${cu.name[0]}รออยู่ที่เคาน์เตอร์`,`🔔 ${cu.name[1]} is at the counter`]))}ui()});ui();return true}
const chime=()=>{tone(988,.18,'sine',.05);tone(784,.3,'sine',.05,.16)};
function reslot(){queue().forEach((p,i)=>{const to=SLOTS[i],end=p.path.length?p.path[p.path.length-1]:null;if(end){p.path=Nav.trip([p.f.g.position.x,p.f.g.position.z],[...p.path.slice(0,-1),to])}else if(Math.hypot(p.f.g.position.x-to[0],p.f.g.position.z-to[1])>.05){p.ready=false;go(p,[to],()=>{p.ready=true;p.face=0;ui()})}})}
function leave(p,msg){const z=p.f.g.position.z,to=port(false,side()*16,0,8),out=[EXIT[1],[Math.sign(to.x)*1.5,-6.3],[to.x,-6.4],[to.x,to.z]];p.kind='leaving';p.text=msg||'';p.hold=msg?2.4:0;go(p,z>-4.6?[EXIT[0],...out]:out.slice(1),()=>remove(p));reslot();ui()}
const accept=p=>leave(p,L([p.cu.female?'ขอบคุณค่ะ เดี๋ยวกลับมารับนะคะ':'ขอบคุณครับ เดี๋ยวกลับมารับนะครับ','Thanks! I\'ll be back to pick it up']));
const decline=p=>leave(p,L(['ไม่เป็นไร ไว้โอกาสหน้า 😢','Oh well, maybe next time 😢']));
/* ลูกค้ากลับมารับเครื่อง */
function deliver(cu,look,done){const from=port(false,0,0,10,-1),p=spawn('pickup',from.x,from.z,look||randomLook(cu.female));p.speed=2.6;p.cu=cu;
 const pc=showPC(2.75,1.08,1.68,-Math.PI/2);p.box=pc;
 go(p,[[from.x,-6.3],...ENTER,[2.6,-1],[3.35,.7]],()=>{p.face=0;chime();p.text=L([p.cu.female?'ว้าว สวยมากค่ะ! ขอบคุณค่ะ ❤':'ว้าว สวยมากครับ! ขอบคุณครับ ❤','Wow, it looks great! Thank you ❤']);p.cheer=3;setTimeout(done,0);
  p.wait=3.2;p.after=()=>{scene.remove(pc);pc.position.set(0,.82,.36);pc.rotation.y=-Math.PI/2;pc.userData.pc=1;p.f.g.add(pc);p.carry=true;leave(p,L(['บ๊ายบาย 👋','Bye 👋']));p.hold=0}})}
function clear(){while(people.length){const p=people[0];if(p.box&&!p.carry)scene.remove(p.box);remove(p)}tCust=1.2}
/* พนักงานในร้านอื่น ๆ */
ZONES.forEach(z=>{if(!z.keeper)return;const sg=z.face<0?1:-1,f=figure(Object.assign(randomLook(),{acc2:0,noPack:1}));f.g.position.set(z.x+sg*z.keeper[0],0,z.fz+sg*z.keeper[1]);f.g.rotation.y=z.face<0?Math.PI:0;scene.add(f.g);f.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>{if(!x||!x.emissive||KEEPMATS.includes(x))return;if(x.map){x.emissive.set(0xffffff);x.emissiveMap=x.map}else x.emissive.copy(x.color);x.needsUpdate=true;KEEPMATS.push(x)})});KEEPERS.push({f,t:Math.random()*5,speed:1,seed:Math.random()*9})});
/* two people at the arcade machines, by day */
if(ARC)ARC.players.forEach(c=>{const f=figure(Object.assign(randomLook(),{acc2:0,noPack:1,cane:0,coat:null}));f.g.position.set(c.fx,0,c.fz);f.g.rotation.y=c.t+Math.PI;scene.add(f.g);KEEPERS.push({f,t:Math.random()*5,speed:1,seed:Math.random()*9,o:{type:1},day:1})});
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
const VIEWS={inside:{t:[0,1,-1.1],r:9.4,th:.28,ph:1.16,lim:[-1.1,1.1,.55,1.45,4,14],pan:[[-5,5],[.3,4],[-4.5,3.5]]},outside:{t:[0,3.4,-5],r:10.5,th:Math.PI,ph:1.4,lim:[Math.PI-1.1,Math.PI+1.1,.85,1.58,6,10.6],pan:[[-16,16],[.8,9],[-7,-3]]}};
let view='inside',cur={t:[0,1,-1.1],r:9.4,th:.28,ph:1.16},goal=JSON.parse(JSON.stringify(VIEWS.inside)),drag=null;
const setView=v=>{if(pov)exitPOV();view=v;goal=JSON.parse(JSON.stringify(VIEWS[v]));roof()};
/* ceiling, lamps and the walls that stand between the camera and the shop: only for whoever walks inside, or looks from the street */
const roof=()=>{ceil.visible=!!pov;inLights.forEach(o=>o.b.visible=!!pov);upper.visible=!!pov||view=='outside'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* เลื่อนกล้อง (แกน X/Y): คลิกขวาลาก · Shift+ลาก · ลากสองนิ้ว · ปุ่ม WASD/ลูกศร */
function pan(dx,dy){const P=goal.pan;if(!P)return;const k=goal.r*.0016;const rx=Math.cos(cur.th),rz=-Math.sin(cur.th);
 goal.t[0]=clamp(goal.t[0]-dx*k*rx,P[0][0],P[0][1]);goal.t[2]=clamp(goal.t[2]-dx*k*rz,P[2][0],P[2][1]);goal.t[1]=clamp(goal.t[1]+dy*k,P[1][0],P[1][1])}
const ptrs=new Map();
cv.addEventListener('contextmenu',e=>{if(s.view=='shop')e.preventDefault()});
cv.addEventListener('pointerdown',e=>{if(s.view!='shop')return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,pan:e.button==2||e.button==1||e.shiftKey||ptrs.size>1}});
addEventListener('pointermove',e=>{if(!drag||s.view!='shop')return;const prev=ptrs.get(e.pointerId);if(!prev)return;   /* a finger on the walking stick must not turn the view */{prev.px=prev.x;prev.py=prev.y;prev.x=e.clientX;prev.y=e.clientY}
 if(ptrs.size>1){if(prev)pan((e.clientX-prev.px)/ptrs.size,(e.clientY-prev.py)/ptrs.size);drag.x=e.clientX;drag.y=e.clientY;drag.x0=-1e4;return}
if(pov){if(!Aim.free(e))Aim.turn((e.clientX-drag.x)*1.4,(e.clientY-drag.y)*1.35);drag.x=e.clientX;drag.y=e.clientY;return}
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
addEventListener('pointerup',e=>{if(!drag||s.view!='shop'||e.pointerId!==drag.id)return;const mv=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0);drag=null;if(mv>8||e.target!=cv)return;const r=ray(e,camera);
 for(const p of queue()){if(r.intersectObject(p.f.g,true).length){clearTimeout(clickT);clickT=setTimeout(()=>talk(p),280);return}}
 if(r.intersectObject(backDoor,true).length){goWorkshop();return}
 const xb=r.intersectObjects(btns.map(b=>b.g),true).find(h=>h.object.userData.xbtn);if(xb){pressCross();return}
 const ca=cabHit(r);if(ca&&typeof Arcade!='undefined'){Arcade.open(ca);return}
 const ib=r.intersectObjects(infoBox.l||[],false)[0];if(ib&&ib.distance<7)partInfo(ib.object.userData.pk)});let clickT=0;
/* shelf boxes you can tap: a short card on what the part is and does */
const PARTINFO=[
 ['🎮','การ์ดจอ','Graphics card (GPU)','วาดภาพทุกอย่างที่เห็นบนจอ ยิ่งแรง เกมยิ่งลื่นและสวย','Draws everything you see on screen; stronger = smoother, prettier games','เหมือนจิตรกรที่วาดภาพให้ 60 รูปต่อวินาที','Like a painter making 60 pictures a second','เสียบช่อง PCIe x16 ช่องบนสุด และต่อสายไฟ PCIe จาก PSU','Goes in the top PCIe x16 slot and needs PCIe power from the PSU'],
 ['🧠','ซีพียู','Processor (CPU)','สมองของคอม คิดคำนวณและสั่งงานทุกอย่าง','The brain: does the maths and runs every program','เหมือนหัวหน้าห้องที่แจกงานให้ทุกคน','Like the class leader handing out every task','วางให้สามเหลี่ยมมุมตรงกัน ห้ามกด และต้องทาซิลิโคนก่อนใส่ฮีตซิงก์','Match the triangle, never force it, and add thermal paste before the cooler'],
 ['📝','แรม','Memory (RAM)','ที่จดงานชั่วคราวระหว่างเปิดโปรแกรม ปิดเครื่องแล้วข้อมูลหาย','Short-term workspace for open programs; cleared when power is off','เหมือนโต๊ะทำการบ้าน โต๊ะใหญ่วางของได้เยอะ','Like a desk: a bigger desk holds more at once','ใส่เป็นคู่ในช่อง A2/B2 กดจนคลิปล็อกทั้งสองฝั่ง','Install as a pair in A2/B2 and press until both clips click'],
 ['💾','เอสเอสดี','Storage (SSD)','เก็บเกม รูป และวินโดวส์ไว้ถาวร ปิดเครื่องก็ไม่หาย','Keeps Windows, games and photos even when the power is off','เหมือนตู้เก็บของ ยิ่งเร็วยิ่งหยิบของได้ไว','Like a cupboard; faster = quicker to fetch things','M.2 เสียบเอียงแล้วกดลง ขันน็อตตัวเล็กยึด','An M.2 drive slides in at an angle, then press down and screw it in'],
 ['🔌','พาวเวอร์ซัพพลาย','Power supply (PSU)','แปลงไฟบ้านเป็นไฟที่ชิ้นส่วนในคอมใช้ได้','Turns wall power into the power every part can use','เหมือนหัวใจที่สูบเลือดไปเลี้ยงทุกอวัยวะ','Like a heart pumping blood to every organ','เลือกวัตต์ให้เหลือเผื่อราว 20–30% จากที่เครื่องใช้จริง','Pick about 20–30% more watts than the build really draws'],
 ['🌀','พัดลม','Case fan','ดูดลมเย็นเข้า เป่าลมร้อนออก ให้เครื่องไม่ร้อนเกิน','Pulls cool air in and pushes hot air out','เหมือนหน้าต่างที่เปิดให้ลมผ่านห้อง','Like opening windows so air flows through a room','ด้านหน้าดูดเข้า ด้านหลัง/บนเป่าออก ดูลูกศรข้างพัดลม','Front fans pull in, rear/top push out; check the arrow on the frame']];
function partInfo(k){const d=PARTINFO[k%PARTINFO.length];if(!d||typeof modal!='function')return;const m=(typeof World!='undefined'&&World.MODEL||{})[['GPU','CPU','RAM','SSD','PSU','FAN'][k]]||['',''];
 modal(`<h2>${d[0]} ${L([d[1],d[2]])}</h2><div class="speech"><b>${L(['ทำอะไร?','What does it do?'])}</b><br>${L([d[3],d[4]])}</div>
 <p>💡 ${L([d[5],d[6]])}</p><p>🔧 <b>${L(['ตอนประกอบ:','When building:'])}</b> ${L([d[7],d[8]])}</p>${m[0]?`<p style="opacity:.75">📦 ${m[0]} · ${m[1]}</p>`:''}
 <div class="row"><button class="go" onclick="unmodal()">${L(['เข้าใจแล้ว!','Got it!'])}</button></div>`)}
/* window-shoppers: walk in, stop at a shelf or the showcase, pick a box up and look it over, maybe try a second spot, then leave */
const BROWSE=[{via:[[-2.4,-3]],at:[-4.7,-2.9],face:-Math.PI/2,k:[4,0,1]},{via:[[-2.4,-3]],at:[-4.7,-1.4],face:-Math.PI/2,k:[4,0,2]},{via:[[-2.4,-3],[-2.4,-.3]],at:[-4.7,.2],face:-Math.PI/2,k:[4,0,2]},
 {via:[[-2.4,-3],[-2.3,2.2]],at:[-3.3,3.3],face:0,k:[4,0,1,2]},{via:[],at:[2.0,-1.9],face:Math.PI/2,k:null}];
let browseGeo=null;
function browse(){const from=port(false,side()*16,0,8,-1),sg=Math.sign(from.x),p=spawn('look',from.x,from.z),out=()=>{const to=port(false,-sg*16,0,8);return [...EXIT,[to.x,-6.4],[to.x,to.z]]};let left=Math.random()<.45?2:1,prev=null;
 const visit=()=>{if(!s.open){go(p,out(),()=>remove(p));return}const open=BROWSE.filter(b=>b!==prev&&!people.some(o=>o!==p&&o.spot===b)),b=open[(Math.random()*open.length)|0],back=prev?prev.via.slice().reverse():[];prev=p.spot=b;   /* one visitor to a shelf */
  go(p,[...back,...b.via,b.at],()=>{if(!s.open){go(p,[...b.via.slice().reverse(),...out()],()=>remove(p));return}p.face=b.face;let box=null;
   if(b.k&&typeof World!='undefined'&&World.productMats){browseGeo=browseGeo||new THREE.BoxGeometry(.3,.2,.24);browseGeo.userData.shared=1;box=new THREE.Mesh(browseGeo,World.productMats(b.k[(Math.random()*b.k.length)|0],'+x'));box.position.set(0,.98,.3);box.rotation.y=Math.PI/2;p.f.g.add(box);p.carry=true}
   p.mood=Math.random()<.6?'happy':'neutral';setMood(p.f,p.mood);p.mt=6;p.text=b.k?(Math.random()<.5?'🤔':'😍'):'🤩';p.wait=4+Math.random()*3;
   p.after=()=>{if(box){p.f.g.remove(box);p.carry=false}p.text='';if(!s.open)left=0;if(--left>0)visit();else go(p,[...b.via.slice().reverse(),...out()],()=>remove(p))}})};
 go(p,[[from.x,-6.3],[sg,-6.2],ENTER[0]],visit)}
function infoBox(m,k){m.userData.pk=k;(infoBox.l||(infoBox.l=[])).push(m);return m}   /* hoisted: the shelves call it before this line runs */
addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('wheel',e=>{if(s.view!='shop')return;e.preventDefault();if(pov){pov.dist=clamp((pov.dist||2.6)*(e.deltaY>0?1.12:.89),1.2,6);if(e.deltaY>0&&!pov.third)pov.third=true;else if(e.deltaY<0&&pov.dist<=1.25)pov.third=false;return}goal.r=clamp(goal.r*(e.deltaY>0?1.1:.9),goal.lim[4],goal.lim[5])},{passive:false});


/* ---------- ไฟถนน: เสาไฟริมทางเท้าทั้งสองฝั่ง + แสงตกกระทบพื้น (เปิดตอนค่ำ) ---------- */
const SL={bulb:new THREE.MeshBasicMaterial({color:0x555555})},slG=new THREE.Group();scene.add(slG);   /* one group and shared materials: perf.js joins all the lamps into four meshes */
{let LB=0;const hatchM=mt(0x2a2f36,{roughness:.7}),bannM=mt(0xffffff,{roughness:.9,map:tex(384,250,(c,W,H)=>{[['#b8323a','#f6e3bf','ถนนคนเดิน','ทุกเย็นวันเสาร์'],['#1f5f6b','#f2e6c8','ตลาดเก่า','ของกินของใช้'],['#d99a2e','#4a2412','ยินดีต้อนรับ','เที่ยวให้สนุก']].forEach(([b,k,t,u],i)=>{const X=i*128;c.fillStyle=b;c.fillRect(X,0,128,H);c.fillStyle='rgba(255,255,255,.12)';for(let j=0;j<5;j++){c.beginPath();c.arc(X+64,58,14+j*12,0,7);c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.13)';c.stroke()}c.fillStyle=k;c.textAlign='center';for(let a=0;a<8;a++){c.save();c.translate(X+64,58);c.rotate(a*Math.PI/4);c.beginPath();c.ellipse(0,-18,7,16,0,0,7);c.fill();c.restore()}let z=26;do{c.font=`bold ${z}px ${World.FT}`;z--}while(c.measureText(t).width>112);c.fillText(t,X+64,146);z=17;do{c.font=`${z}px ${World.FT}`;z--}while(c.measureText(u).width>112);c.fillText(u,X+64,176);c.fillRect(X+30,196,68,3);c.fillRect(X+44,206,40,3)})})});
 const poleM=mt(0x3f4650,{roughness:.6,metalness:.4}),poolTex=tex(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.5,'rgba(255,190,110,.45)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}),glow={transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false};
 SL.cone=new THREE.MeshBasicMaterial(Object.assign({color:0xffd59a,side:THREE.DoubleSide},glow));SL.pool=new THREE.MeshBasicMaterial(Object.assign({map:poolTex},glow));
 const put=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);if(m.transparent)o.userData.join=1;return add(o,x,y,z,slG)};
 const lamp=(x,z,dir)=>{put(new THREE.CylinderGeometry(.055,.085,5.0,10),poleM,x,2.5,z).castShadow=true;
  /* cast base with a hatch, collars, a curved arm, a lamp head with a hood */
  put(new THREE.LatheGeometry([[.0,0],[.19,0],[.19,.06],[.15,.10],[.135,.42],[.15,.46],[.15,.50],[.10,.58],[.085,.78]].map(p=>new THREE.Vector2(...p)),14),poleM,x,0,z);put(new THREE.BoxGeometry(.012,.2,.12),hatchM,x+(x>0?-1:1)*.142,.27,z);
  [1.0,2.95,4.55].forEach(y=>put(new THREE.CylinderGeometry(.088,.088,.05,10),poleM,x,y,z));
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,4.86,0],[0,5.22,.10],[0,5.40,.42],[0,5.42,.85],[0,5.34,1.2]].map(([a,b,c])=>new THREE.Vector3(a,b,c*dir))),10,.036,6),poleM,x,0,z);put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,4.55,0],[0,4.75,.28],[0,5.05,.42],[0,5.38,.40]].map(([a,b,c])=>new THREE.Vector3(a,b,c*dir))),7,.014,4),poleM,x,0,z);
  {const h=put(new THREE.SphereGeometry(.5,14,7,0,Math.PI*2,0,Math.PI/2),poleM,x,5.20,z+dir*1.4);h.scale.set(.42,.34,.78)}
  /* a pair of street banners on every other lamp */if((LB++)%2==0){[0,1].forEach(k=>{const y=4.28-k*1.0;put(new THREE.BoxGeometry(.025,.025,.60),poleM,x,y,z+dir*.33)});const i=(LB>>1)%3,mk=ry=>{const g=new THREE.PlaneGeometry(.50,.98),u=g.attributes.uv;for(let v=0;v<4;v++)u.setX(v,(i+u.getX(v))/3);const b=put(g,bannM,x+(ry>0?.004:-.004),3.78,z+dir*.36);b.rotation.y=ry};mk(Math.PI/2);mk(-Math.PI/2)}put(new THREE.BoxGeometry(.26,.04,.5),SL.bulb,x,5.17,z+dir*1.4);
  put(new THREE.ConeGeometry(2.4,5.1,24,1,true),SL.cone,x,2.6,z+dir*1.4);put(new THREE.PlaneGeometry(6.5,6.5),SL.pool,x,.03,z+dir*1.4).rotation.x=-Math.PI/2;SOB.push([x,z,.14])};
 [-46.8,-32.8,-24.3,-12.2,12.2,24.3,32.8,46.8].forEach(x=>lamp(x,-7.95,-1));[-38.4,-25.3,-12,6,18,30.1,46.8].forEach(x=>lamp(x,-16.1,1))}
let slOn=-1;function streetLamps(n){const on=n>.4?1:0,k=Math.max(0,(n-.3)/.7);SL.pool.opacity=on*.75*k;SL.cone.opacity=on*.06*k;SL.cone.visible=SL.pool.visible=!!on&&k>0;if(on!==slOn){slOn=on;SL.bulb.color.setHex(on?0xfff1cf:0x555555);SOI_TUBES.forEach(t=>t.material===soiGlowRef[0]?t.visible=!!on:t.material.color.setHex(on?0xe8fbff:0x666666))}}

/* ---------- ประตูหลังร้าน (ผนังซ้าย) เชื่อมไปห้องช่าง ---------- */
const BDOOR={x:-5.9,z:2.3};let backDoor,bdPanel,bdOpen=0,backP=null,going=0;
/* the workshop's own door, seen from this side: .17 m to one of its units, a little wider for people to pass */
{const g=backDoor=Props.door({name:['ห้องช่าง','Workshop'],plate:'STAFF ONLY',
 icon:c=>{/* a screen on the bench and a spanner */c.fillStyle='#fff4dc';c.fillRect(-40,-34,62,42);c.fillStyle='#245f59';c.fillRect(-34,-28,50,30);c.fillStyle='#8fe0cf';c.fillRect(-28,-21,22,5);c.fillRect(-28,-12,34,5);c.fillStyle='#fff4dc';c.fillRect(-14,8,10,10);c.fillRect(-26,18,34,6);c.save();c.translate(24,12);c.rotate(.62);c.fillStyle='#e8c878';c.fillRect(-5,-24,10,46);c.beginPath();c.arc(0,-28,13,0,7);c.arc(0,24,11,0,7);c.fill();c.fillStyle='#245f59';c.fillRect(-5,-44,10,15);c.beginPath();c.arc(0,24,5,0,7);c.fill();c.restore()},
 view:(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);[['#ffe6b4',0],['#ffd796',.42],['#d59a5c',.66],['#6f452b',.70],['#9a6a42',1]].forEach(([k,p])=>q.addColorStop(p,k));c.fillStyle=q;c.fillRect(0,0,w,h);
  c.fillStyle='#b98654';c.fillRect(28,h*.20,200,h*.17);[['#d9483b',44,.23,8,52],['#4a86c5',66,.23,8,60],['#58a06e',90,.24,8,44],['#e8ecef',116,.23,34,8],['#e8ecef',129,.23,8,56],['#f0b545',168,.24,26,26],['#3b4452',202,.23,12,58]].forEach(([k,x,y,a,b])=>{c.fillStyle=k;c.fillRect(x,h*y,a,b)});
  c.fillStyle='#2b3340';c.fillRect(40,h*.44,96,58);c.fillStyle='#8fe0cf';c.fillRect(47,h*.44+7,82,44);c.fillStyle='#2b3340';c.fillRect(82,h*.44+58,12,14);c.fillStyle='#38404e';c.fillRect(160,h*.43,50,82);['#ff8ab8','#8fe0cf','#ffd166'].forEach((k,i)=>{c.strokeStyle=k;c.lineWidth=4;c.beginPath();c.arc(185,h*.455+i*24,9,0,7);c.stroke()});c.fillStyle='#8a5a34';c.fillRect(12,h*.552,232,14);c.fillRect(24,h*.57,14,h*.12);c.fillRect(218,h*.57,14,h*.12);
  const G=c.createRadialGradient(w/2,h*.13,4,w/2,h*.13,90);G.addColorStop(0,'#fffbe6');G.addColorStop(.3,'#ffe9a8aa');G.addColorStop(1,'#ffe9a800');c.fillStyle=G;c.fillRect(0,0,w,h*.32)}});
 g.position.set(BDOOR.x,0,BDOOR.z);g.rotation.y=Math.PI/2;g.scale.set(.19,.17,.17);scene.add(g);bdPanel=g.userData.hinge;bdPanel.userData.live=1;g.traverse(o=>o.userData.bdoor=1)}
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
  const lb=new THREE.Mesh(new THREE.PlaneGeometry(.18,.08),new THREE.MeshBasicMaterial({map:tex(128,56,(c)=>{c.fillStyle='#f5c400';c.fillRect(0,0,128,56);c.fillStyle='#111';c.font='bold 24px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText('กดข้าม',64,36)})}));lb.position.set(0,1.21,bz*.181);lb.rotation.y=bz>0?0:Math.PI;g.add(lb);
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
const nearPharm=()=>{if(!pov||pov.dead||!s.hurt)return null;const g=pov.p.f.g;return ZONES.find(Z=>(Z.type=='ร้านยา'||Z.type=='คลินิก')&&Math.abs(g.position.x-Z.x)<Z.w/2&&(g.position.z-Z.fz)*-Z.face>.3)||null};
function heal(){if(!s.hurt)return;const fee=Math.min(HEAL,Math.max(0,s.money));s.money-=fee;s.hurt=0;tone(660,.08,'triangle',.05);tone(990,.12,'triangle',.05,.1);
 if(typeof toast=='function')toast(L(['💊 รักษาแล้ว หายเจ็บ! จ่าย ฿'+fee.toLocaleString(),'💊 Treated, all better! Paid ฿'+fee.toLocaleString()]));if(typeof save=='function')save();if(typeof ui=='function')ui()}
/* s.hurt: 0 = fine, 1 = just hit ... 2 = worst. Unpaid injuries get worse over 5 min of walking: slower, pulsing blackout + blur, slight stagger */
const WORSEN=300;let hurtV=null,hurtT=0;function hurtFX(){const now=performance.now()/1000,dt=Math.min(.1,now-(hurtT||now));hurtT=now;
 if(s.hurt&&pov&&!pov.dead)s.hurt=Math.min(2,s.hurt+dt/WORSEN);
 const on=!!(s.hurt&&s.view=='shop'),cv=document.getElementById('cv');if(!hurtV){if(!on)return;const st=document.querySelector('.stage');if(!st)return;hurtV=document.createElement('div');hurtV.style.cssText='position:absolute;inset:0;pointer-events:none;transition:opacity .6s';st.insertBefore(hurtV,cv?cv.nextSibling:null)}   /* right after the canvas: hint, bubbles and timer stay readable on top */
 hurtV.style.opacity=on?'1':'0';if(!on){if(cv&&cv.style.filter)cv.style.filter='';return}
 const sev=s.hurt-1,pl=Math.sin(now*2.2)*.5+.5,dark=(.15+.5*sev+.25*sev*pl).toFixed(2),r=Math.round(58-30*sev);
 hurtV.style.background=`radial-gradient(ellipse at center,transparent ${r}%,rgba(${Math.round(140*(1-sev))},0,0,${dark}) ${r+30}%,rgba(0,0,0,${Math.min(.95,+dark+.15)}))`;
 if(cv)cv.style.filter=sev>.05?`blur(${(sev*pl*2.5).toFixed(1)}px) brightness(${(1-.25*sev*pl).toFixed(2)})`:''}
const nearBtn=()=>{if(!pov)return null;const g=pov.p.f.g;return btns.find(b=>Math.hypot(g.position.x-b.x,g.position.z-b.z)<1.2)||null};

/* ---------- ร้านตู้เกม: เดินเข้าไปเล่นได้ (ห้องทั้งห้องอยู่ใน Props.arcade) ---------- */
let cabT=0;function cabTick(dt,T){if(!ARC||!ARC.zone.g.visible)return;ARC.tick(T,nightNow);if((cabT-=dt)>0||typeof Arcade=='undefined'||Math.hypot(camera.position.x-ARC.zone.x,camera.position.z+3)>14)return;cabT=.12;ARC.screens.forEach((c,i)=>{Arcade.attract(c.id,c.ctx,T+i*4);c.tex.needsUpdate=true})}
function cabHit(r){const h=r.intersectObjects([...cabs.map(c=>c.g),...(ARC&&!pov?[ARC.sign]:[])],false)[0];return h?h.object.userData.arcade:null}
function nearCab(){if(!pov)return null;const g=pov.p.f.g.position;let best=null,bd=.8;cabs.forEach(c=>{const d=Math.hypot(g.x-c.fx,g.z-c.fz);if(d<bd){bd=d;best=c}});return best}
/* ---------- มุมมอง POV: ดับเบิลคลิกที่คน (หรือกดปุ่ม 🎮) เพื่อเข้าไปบังคับเดิน ---------- */
const OBST=[[-3.4,-4.2,1.3,.4],[3.4,-4.2,1.3,.4],[-2.9,1.1,.9,.5],[5.35,-1.4,.45,2.2],[-5.72,-1.4,.25,2.3],[2.4,1.75,1.7,.43],[-5.44,3.78,.28,.28],[5.4,2.6,.3,.3],[5.4,-4.3,.3,.3]];
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(12,9.6),mt(0xf4f1ea,{roughness:.95}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,3.8,-.25);ceil.visible=false;ceil.userData.live=1;scene.add(ceil);
let pov=null;const SELL_HOME=[2.5,2.65];
const SHOPZ={x:0,w:11.98,fz:-5,face:-1,id:9.3,door:.85,obst:OBST};
function unstick(P){const x0=P.x,z0=P.z;for(let r=.25;r<=6;r+=.25)for(let k=0,n=Math.max(8,Math.round(r*16));k<n;k++){const a=k/n*Math.PI*2,x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;if(canStand(x,z)){P.x=x;P.z=z;return true}}P.x=.5;P.z=-6.3;return false}
const slide=(P,mx,mz,ok)=>{const x=P.x,z=P.z;if(ok(x+mx,z))P.x+=mx;if(ok(P.x,z+mz))P.z+=mz;const want=Math.hypot(mx,mz),got=Math.hypot(P.x-x,P.z-z);if(got>want*.6)return;   /* blocked: glide round the obstacle instead of sticking to it */
  for(const a of [.6,-.6,1.1,-1.1,1.5,-1.5]){const c=Math.cos(a),s=Math.sin(a),dx=(mx*c-mz*s)*.8,dz=(mx*s+mz*c)*.8;if(ok(x+dx,z+dz)){P.x=x+dx;P.z=z+dz;return}}};
/* rules = walls, doors and edges of the world; Nav = every real object in between */
function canStand(x,z){return rules(x,z)&&!Nav.solid(x,z)}
/* the player can also jump onto low things (benches, sofas, stone seats): up = how high the feet are above the ground */
const canGo=(x,z,up,close)=>rules(x,z,up,close)&&Nav.open(x,z,up,close),ledge=(x,z)=>z<-24.4&&window.Park&&Park.nav.ready?Park.nav.climb(x,z):Nav.climb(x,z);
let navDirty=false;
function renav(){navDirty=true}   /* call after adding or removing furniture */
function navTick(){if(!navDirty||typeof Life=='undefined')return;navDirty=false;const C=typeof Critters!='undefined'&&Critters.all||[],B=typeof Bustle!='undefined'&&Bustle.riders||[];
 Nav.build(scene,new Set([...people,sellerP,...KEEPERS].map(p=>p.f.g).concat(cars.map(c=>c.g),animals.map(o=>o.o.g),C.map(o=>o.g),B.map(r=>r.g),(Life.flock||[]).map(b=>b.g),Life.movers||[],pigeons.map(b=>b.o.g),typeof Realism!='undefined'?Realism.items.filter(o=>!o.visible):[],doors.map(d=>d.g),[backDoor,bdPanel,ceil],window.MFC&&MFC.movers||[],window.Park&&Park.g||[],window.Cone&&Cone.g||[])),
  [SHOPZ,...ZONES].map(Z=>({x:Z.x,z:Z.fz,hx:Z.door,hz:.45})).concat([{x:-6,z:BDOOR.z,hx:.75,hz:.42}]));
 /* whoever set off before this map existed (page load, new furniture) gets a fresh route */
 [...people,sellerP].forEach(p=>{if(p.path&&p.path.length)p.path=Nav.trip([p.f.g.position.x,p.f.g.position.z],p.path)})}
/* people give way: a walker is pushed off anyone nearer than two shoulders, leaning to its right so two who meet head-on pass each other */
const bodies=()=>[sellerP.f.g,...people.filter(p=>!p.gone).map(p=>p.f.g),...(typeof Life!='undefined'&&Life.movers||[]),...KEEPERS.filter(k=>k.f.g.visible).map(k=>k.f.g),...(window.MFC&&MFC.waiter?[MFC.waiter.g]:[]),...(window.Cone&&Cone.g?[Cone.g]:[])];
/* pushed off course so the next step would enter an object → plan again from here (at most twice a second) */
const graze=(x,z,sx,sz)=>{const k=.2*Math.hypot(sx,sz);return Math.abs(sx)>k&&!Nav.solid(x+sx,z)?1:Math.abs(sz)>k&&!Nav.solid(x,z+sz)?2:0};   /* only the corner of something is in the way: along which axis one can slip past it */
function strayed(p,g,sx,sz,T){if(!Nav.solid(g.position.x+sx,g.position.z+sz)||Nav.solid(g.position.x,g.position.z)||T-(p.rr||-9)<.5||graze(g.position.x,g.position.z,sx,sz))return false;p.rr=T;p.path=Nav.trip([g.position.x,g.position.z],p.path);return true}
function giveWay(g,dt,all,p){if((p.sq=(p.sq||0)-dt)>0)return;   /* boxed in for 1.6 s: slip past for a moment instead of standing there */
 const ox=g.position.x,oz=g.position.z;for(const o of all){if(o===g)continue;let dx=g.position.x-o.position.x,dz=g.position.z-o.position.z;const d=Math.hypot(dx,dz);if(d>.52||d<1e-4)continue;const k=Math.min(.52-d,dt*1.3)/d,x=g.position.x+(dx-dz*.7)*k,z=g.position.z+(dz+dx*.7)*k;if(!Nav.solid(x,z)&&rules(x,z)){g.position.x=x;g.position.z=z}}
 const h=p.hold0||(p.hold0=[ox,oz,0]);if(Math.hypot(h[0]-ox,h[1]-oz)>.35){h[0]=ox;h[1]=oz;h[2]=0}else if((h[2]+=dt)>1.6){h[2]=0;p.sq=1.2}}
/* one step on foot towards (dx,dz), d away. Whoever is in the way is walked round: those who come towards you on the right, those who stand on the nearer side; behind somebody going the same way you slow down */
let stepN=0;
function stride(p,g,dx,dz,d,step,dt,all){let ux=dx/d,uz=dz/d;const X=g.position.x,Z=g.position.z;
 if(!(p.sq>0)){const rx=-uz,rz=ux;let o=null,ahead=Math.min(1.5,d+.2),lat=0;   /* r = right-hand side */
  for(const q of all){if(q===g)continue;const ox=q.position.x-X,oz=q.position.z-Z,a=ox*ux+oz*uz,l=ox*rx+oz*rz;if(a>.02&&a<ahead&&Math.abs(l)<.54){o=q;ahead=a;lat=l}}
  if(o){const w=o.userData.wk,m=w&&stepN-w[2]<3?w[0]*ux+w[1]*uz:0;
   if(m>.5&&ahead>.3)step*=clamp((ahead-.6)/.4,.15,1);
   else{const want=o===p.rd?p.rs:m<-.3?(lat>.3?-1:1):lat>0?-1:1,ok=e=>{const k=.45,f=Math.min(ahead,.4),x=X+rx*e*k+ux*f,z=Z+rz*e*k+uz*f;return!Nav.solid(x,z)&&rules(x,z)},e=ok(want)?want:ok(-want)?-want:0;p.rd=o;p.rs=e||want;
    if(e){const k=Math.min(1.8,(.56+e*lat)/Math.max(ahead,.3)),vx=ux+rx*e*k,vz=uz+rz*e*k,n=Math.hypot(vx,vz),x=X+vx/n*step,z=Z+vz/n*step;if(!Nav.solid(x,z)&&rules(x,z)){ux=vx/n;uz=vz/n}}
    else step*=clamp((ahead-.45)/.4,0,1)}}}
 const w=g.userData.wk||(g.userData.wk=[0,0,0]);w[0]=ux;w[1]=uz;w[2]=stepN;const sx=ux*step,sz=uz*step,e=Nav.solid(X+sx,Z+sz)&&!Nav.solid(X,Z)?graze(X,Z,sx,sz):0;if(e!=2)g.position.x=X+sx;if(e!=1)g.position.z=Z+sz;return Math.atan2(ux,uz)}
/* a corner of the route where somebody stands counts as reached from a short way off, when the next leg is open from here */
const corner=(p,g,d,all)=>{if(p.path.length<2||d>.55)return false;const [x,z]=p.path[0];return all.some(o=>o!==g&&Math.hypot(o.position.x-x,o.position.z-z)<.6)&&Nav.clear([g.position.x,g.position.z],p.path[1])};
function rules(x,z,up,close){const R=.24;if(window.MFC&&MFC.room&&MFC.room(x,z))return true;if(z<-22.9&&window.Park&&Park.room(x,z,up,close))return true;
 if(x<-5.3&&x>-6.6&&Math.abs(z-BDOOR.z)<.42&&z>-4)return true;
 for(const Z of [SHOPZ,...ZONES]){if(Math.abs(x-Z.x)>Z.w/2)continue;const dz=(z-Z.fz)*-Z.face;if(dz<=-(.15+R))continue;
  if(dz<.15+R)return Math.abs(x-Z.x)<Z.door-R*.4;                       /* ช่องประตู */
  if(Z===SHOPZ&&x<-5.3&&x>-6.6&&Math.abs(z-BDOOR.z)<.42)return true;             /* ประตูหลังร้าน */
  if(Math.abs(x-Z.x)>Z.w/2-R-.08||dz>Z.id-R)return false;
  return true}
 for(const A of ALLEYS)if(x>A.x0+R&&x<A.x1-R&&(z-A.zA)*A.dir>-.3&&(A.zB-z)*A.dir>.35+R)return true;
 return Math.abs(x)<48.75&&z<-5.03-R&&z>-17.98+R}
function enterPOV(p){if(!p||p.gone)return;if(pov)exitPOV();if(p!==sellerP)sellerP.path=[];
 pov={p,yaw:p.f.g.rotation.y,pitch:-.08,third:false,dist:2.6,saved:{path:p.path||[],done:p.done||null,ready:p.ready}};
 p.path=[];p.done=null;p.ctl=true;roof();
 toast('🎮 '+L(['เดินเองได้แล้ว','You are walking now']));if(typeof ui=='function')ui()}
function bridge(p,pts){if(!pts.length)return pts;const inP=p.f.g.position.z>-5,inT=pts[0][1]>-5;return inP==inT?pts:inP?[...EXIT,...pts]:[[clamp(p.f.g.position.x,-1,1)*.5,-6],...ENTER,...pts]}
function exitPOV(){if(!pov)return;const {p,saved}=pov;p.f.g.position.y-=(pov.y||0)+(pov.on||0);pov=null;p.ctl=false;p.f.g.visible=true;roof();
 if(!p.gone){if(p===sellerP){sellerP.path=Nav.trip([p.f.g.position.x,p.f.g.position.z],bridge(p,[[4.45,.9],[4.45,2.65],SELL_HOME]))}
  else if(saved.path.length)go(p,bridge(p,saved.path),saved.done);
  else if(p.kind=='cust'&&saved.ready){const i=queue().indexOf(p),sl=SLOTS[Math.max(0,i)];p.ready=false;go(p,bridge(p,[sl]),()=>{p.ready=true;p.face=0;if(typeof ui=='function')ui()})}
  else if(p.kind=='walk'){const opp=p.f.g.position.z<-11,to=port(opp,p.f.g.position.x,4,40);go(p,bridge(p,[[to.x,opp?-17.1:-6.4],[to.x,to.z]]),()=>remove(p))}}
 if(typeof ui=='function')ui()}
function st_flash(){const f=document.getElementById('flash');if(f){f.className='on';setTimeout(()=>f.className='',200)}}
function respawn(exit){if(!pov)return;const p=pov.p,g=p.f.g,f=p.f;pov.dead=null;pov.y=0;pov.on=0;pov.vy=0;g.position.set(.5,0,-6.3);g.rotation.set(0,Math.PI,0);[...f.legs,...(f.knees||[]),...f.arms,...f.arms.map(a=>a.userData.fore),f.head,f.body].forEach(o=>{if(o){o.rotation.set(0,0,0)}});f.arms.forEach((a,i)=>a.rotation.z=i?.09:-.09);pov.yaw=Math.PI;pov.third=false;pov.dist=2.6;if(exit)exitPOV()}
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
  if(d.shown&&d.t<-.5&&document.getElementById('cz').className!='on'){respawn();return false}   /* GAME OVER closed without a choice: respawn instead of staying stuck */
  if(d.t<=0&&!d.shown){d.shown=1;if(typeof modal=='function')modal(`<b style="font-size:26px;color:#f87171">💥 GAME OVER</b><p>${L(['โดนรถชน! บาดเจ็บ เดินช้าลงนิดหน่อย กระโดดไม่ได้ ถ้าปล่อยไว้นานจะวิ่งไม่ได้ ไปรักษาที่ร้านยาข้างร้านเรา ค่ารักษา ฿'+HEAL+' 💊<br>ข้ามถนนต้องกดปุ่มที่เสาไฟแล้วรอไฟเขียวนะ 🚦','Hit by a car! You are hurt: a bit slower and no jumping; leave it too long and you cannot run. Get treated at the pharmacy next door for ฿'+HEAL+' 💊<br>Press the crossing button and wait for the walk signal 🚦'])}</p><div class="center"><button class="go" onclick="unmodal();Shop.respawn()">🔄 ${L(['เกิดใหม่หน้าร้าน','Respawn at the shop'])}</button> <button onclick="unmodal();Shop.respawn(1)">${L(['ออกจาก POV','Exit POV'])}</button></div>`)}
  return false}
 {let t=window.Ride&&Ride.on?0:ledge(g.position.x,g.position.z);const up=(pov.y||0)+(pov.on||0);if(t>up+.12)t=0;pov.y=Math.max(0,up-t);pov.on=t}   /* on = the low thing underfoot; walking off it leaves the feet where they were, then they fall */
 pov.vy=(pov.vy||0)-14*dt;pov.y=Math.max(0,pov.y+pov.vy*dt);if(pov.y==0)pov.vy=0;{const h=window.Park?Park.height(g.position.x,g.position.z):0;pov.gy=lerp(pov.gy||0,h,Math.min(1,dt*12));g.position.y=pov.y+pov.on+pov.gy}
 for(const c of cars){if(Math.abs(g.position.x-c.g.position.x)<1.55&&Math.abs(g.position.z-c.g.position.z)<.8&&pov.y<1.05&&c.sp>.4){const dir=Math.sign(c.v);
  const f=p.f,R=(a,b)=>a+Math.random()*(b-a),J=[];
  const jt=(o,ax,lo,hi,rest)=>{if(o)J.push({o,ax,a:o.rotation[ax],v:R(-14,14),lo,hi,rest,ph:R(0,6)})};
  if(!f.hero){f.legs.forEach(l=>{jt(l,'x',-1.6,1.6,R(-.6,.6));jt(l,'z',-.7,.7,R(-.4,.4))});(f.knees||[]).forEach(k=>jt(k,'x',0,2.2,R(.2,1.4)));
  f.arms.forEach(a=>{jt(a,'x',-3,1.5,R(-2.2,.6));jt(a,'z',-1.6,1.6,R(-1.2,1.2));jt(a.userData.fore,'x',-2.2,0,R(-1.6,-.2))});jt(f.head,'x',-.8,.8,R(-.5,.5));jt(f.head,'z',-.6,.6,R(-.4,.4));jt(f.body,'z',-.5,.5,R(-.3,.3));}
  s.hurt=1;pov.dead={t:3,vx:dir*(c.sp*2.2+4),vy:R(7,9),vz:R(-2.5,2.5),wx:R(-9,9),wy:R(-6,6),wz:-dir*R(6,11),J,kick(k){J.forEach(j=>j.v+=R(-10,10)*k)}};pov.third=true;pov.dist=4;st_flash();const a=0;tone(90,.5,'sawtooth',.18,.3);tone(160,.25,'square',.12,.5);tone(1200,.3,'sawtooth',.05,.2,.05);return false}}
 if(window.Pad){Pad.show(true,()=>{if(!pov||pov.dead||s.hurt||(pov.y||0)>.001)return;pov.vy=4.6;tone(330,.08,'triangle',.05)});Pad.keys(held)}   /* touch screens: the stick walks here too, not only in the workshop */
 if(window.Ride&&Ride.on)return Ride.move(dt,held,pov);
 const f=(held.w||held.arrowup?1:0)-(held.s||held.arrowdown?1:0),r=(held.d||held.arrowright?1:0)-(held.a||held.arrowleft?1:0);
 if(held.q)pov.yaw+=dt*1.8;if(s.hurt>1.1&&(f||r))pov.yaw+=Math.sin(performance.now()/650)*(s.hurt-1)*.6*dt;   /* stagger */if(held.e)pov.yaw-=dt*1.8;
 const crouch=!!(held.c||held.control),run=!!held.shift&&!crouch&&!(s.hurt>1.5);   /* light injury can still jog */
 const up=pov.y+pov.on;if(!(pov.y>.05)&&!canGo(g.position.x,g.position.z,up,1)){pov.stuckT=(pov.stuckT||0)+dt;if(pov.stuckT>.35){pov.stuckT=0;const ok=unstick(g.position);dispatchEvent(new CustomEvent('unstuck',{detail:ok}))}}else pov.stuckT=0;   /* never trapped: inside a wall/prop after a teleport, faint, crash or a pushing NPC -> step to the nearest open spot */
 let moving=false;if(f||r){const sp=(crouch?1:run?4.5:2.2)*(s.hurt?.85-.25*(s.hurt-1):1)*(typeof Surv!='undefined'?Surv.slow:1)*dt,fx=Math.sin(pov.yaw),fz=Math.cos(pov.yaw),len=Math.hypot(f,r);
  const mx=(fx*f-fz*r)/len*sp,mz=(fz*f+fx*r)/len*sp,x=g.position.x,z=g.position.z;
  {const near=[...bodies().filter(o=>o!==g).map(o=>[o,.42]),...animals.map(a=>[a.o.g,.3])];   /* the player cannot walk through people or pets, but can always step away */
   const cd=(c,x,z)=>Math.max(Math.abs(x-c.g.position.x)-1.62,Math.abs(z-c.g.position.z)-.98);   /* nor through a car */
   const close=!canGo(x,z,up);   /* just stepped down beside something: let it shuffle clear */
   slide(g.position,mx,mz,(x,z)=>canGo(x,z,up,close)&&!cars.some(c=>{const n=cd(c,x,z);return n<0&&n<cd(c,g.position.x,g.position.z)})&&!near.some(([o,r])=>{const n=Math.hypot(o.position.x-x,o.position.z-z);return n<r&&n<Math.hypot(o.position.x-g.position.x,o.position.z-g.position.z)}))}moving=Math.hypot(g.position.x-x,g.position.z-z)>sp*.2;
  if(pov.third){const a=Math.atan2(mx,mz);turn(g,a,dt*2.2);Aim.follow(pov,a,dt)}}
 pov.push=(f||r)&&!moving?(pov.push||0)+dt:0;   /* seconds of walking against something without getting anywhere (glitch.js) */
 if(!pov.third)g.rotation.y=pov.yaw;   /* 3rd person: the body only turns while walking, so the camera can orbit round to see the face */
 if(g.position.x<-5.78&&g.position.x>-6.8&&Math.abs(g.position.z-BDOOR.z)<.5&&!going)goWorkshop();   /* only at our back door, not any spot that far left (e.g. a soi) */
 g.visible=pov.third;p.v=crouch?1:run?4.5:2.2;pov.crouch=crouch;anim(p,dt,moving,{carry:p.carry,run,crouch,air:pov.y>.02});return nearDoor(g)}
function povCam(){const g=pov.p.f.g,sc=g.scale.y||1,fx=Math.sin(pov.yaw),fz=Math.cos(pov.yaw),cp=Math.cos(pov.pitch);
 const k=window.Ride&&Ride.on?-.3:.14,eye=new THREE.Vector3(g.position.x+fx*k,(pov.crouch?1.12:1.55)*sc+g.position.y,g.position.z+fz*k),look=new THREE.Vector3(fx*cp,Math.sin(pov.pitch),fz*cp);
 if(pov.third){const d=pov.dist,tgt=new THREE.Vector3(g.position.x,1.45*sc+g.position.y,g.position.z);let back=tgt.clone().addScaledVector(look,-d);back.y+=.35;
  /* อย่าให้กล้องทะลุผนัง/เพดาน */
  if(g.position.z>-4.85&&Math.abs(g.position.x)<6.2){back.x=clamp(back.x,-5.6,5.6);back.z=clamp(back.z,-4.7,3.95);back.y=clamp(back.y,.4,3.6)}else{back.y=Math.max(.4+(window.Park?Park.height(back.x,back.z):0),back.y);
   /* inside a neighbour's shop: keep the camera between its walls, ceiling and door (else it clips through and the view jumps) */
   const Z=ZONES.find(q=>Math.abs(g.position.x-q.x)<q.w/2&&(g.position.z-q.fz)*-q.face>.4&&(g.position.z-q.fz)*-q.face<q.id);
   if(Z){const sg=-Z.face,d=clamp((back.z-Z.fz)*sg,.25,Z.id-.25);back.z=Z.fz+d*sg;back.x=clamp(back.x,Z.x-Z.w/2+.3,Z.x+Z.w/2-.3);back.y=clamp(back.y,.4,Z.gh-.3)}
   const A=ALLEYS.find(a=>g.position.x>a.x0&&g.position.x<a.x1&&(g.position.z-a.zA)*a.dir>0&&(g.position.z-a.zB)*a.dir<.4);if(A){back.x=clamp(back.x,A.x0+.36,A.x1-.36);if(A!==ALLEYS[7]&&(back.z-A.zB)*A.dir>-.3)back.z=A.zB-A.dir*.3}   /* in a soi: stay between its walls */
   /* on the street: stop at the shop fronts, but look on through a soi's mouth or the door you are walking out of */
   const px=g.position.x,pz=g.position.z,w=back.z>-5.12?-5.12:back.z<-17.88?-17.88:0;if(w&&!Z&&!A&&pz<-5.12&&pz>-17.88){const x=px+(back.x-px)*(w-pz)/(back.z-pz),F=w>-9?-5:-18,a=ALLEYS.find(a=>a.zA==F&&x>a.x0&&x<a.x1);
    if(a)back.x=clamp(back.x,a.x0+.36,a.x1-.36);else if(!(Math.abs(w-pz)<1.5&&[SHOPZ,...ZONES].some(q=>q.fz==F&&Math.abs(px-q.x)<q.door+.15))){back.x=x;back.z=w}}}
  if(window.MFC&&MFC.hall&&g.position.x>32.7&&MFC.room(g.position.x,g.position.z)){const q=MFC.hall;back.x=clamp(back.x,g.position.z>-.4&&g.position.z<1.7?31:q.X0+.2,q.X1-.2);back.z=clamp(back.z,q.Z0+.2,q.Z1-.25);back.y=clamp(back.y,.4,2.75)}
  if(window.Park)Park.view(g.position,back);camera.position.copy(back);camera.lookAt(tgt.addScaledVector(look,1.5))}
 else{camera.position.copy(eye);camera.lookAt(eye.add(look))}
 if(camera.fov!=70){camera.fov=70;camera.updateProjectionMatrix()}}
cv.addEventListener('dblclick',e=>{if(s.view!='shop'||Aim.locked)return;clearTimeout(clickT);const r=ray(e,camera);let best=null,bd=1e9;
 for(const p of [...people.filter(p=>!p.gone&&!p.stay),sellerP,...KEEPERS]){if(pov&&pov.p===p)continue;const h=r.intersectObject(p.f.g,true)[0];if(h&&h.distance<bd){bd=h.distance;best=p}}
 if(best)enterPOV(best)});
/* ---------- อัปเดต ---------- */
let firstCust=true,tCust=1.2,tWalk=.5,tLook=8,doorOpen=0,clkT=0,cullT=0;const v=new THREE.Vector3();
function update(dt,T){
 navTick();envTick(dt,T);fadeOpp(dt);keyPan(dt);cabTick(dt,T);
 if(s.started&&!holdTime()){s.clock+=dt/HOUR;if(s.open&&s.clock>=CLOSE)closeShop(true);if(s.clock>=24+OPEN)newDay()}
 if(s.started&&s.open&&s.clock<CLOSE-.3){const h=s.clock,busy=(h>11.5&&h<13.5)||(h>17&&h<19)?.75:1;if((tCust-=dt)<=0){
  /* ลูกค้ามาทีละคน ห่างกันพอสมควร: ถ้ามีคนรออยู่แล้วโอกาสที่คนใหม่จะเข้ามาน้อยลงมาก */
  const n=queue().length,chance=n==0?1:n==1?.25:.05;
  if(Math.random()<chance&&arrive())tCust=(55+Math.random()*75)*busy*(s.job?1.3:1);else tCust=15+Math.random()*15}}
 light();if((clkT-=dt)<=0){clkT=.25;const e=document.getElementById('clk');if(e){const h=s.clock%24,ic=h>=6.5&&h<18.5?'☀️':h>=18.5&&h<19.6?'🌇':'🌙',left=Math.max(0,Math.ceil((CLOSE-s.clock)*HOUR)),t=`${ic} ${L(['วันที่','Day'])} ${s.day} · ${hhmm()}${innerWidth>=1100&&view!='bench'&&s.view=='shop'&&s.open&&left?' · '+L(['ปิดใน','closes in'])+' '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):''}`;if(e._t!==t){e._t=t;e.textContent=t}}   /* not compared with what is there: ui4.js swaps the emoji for a drawn icon, and the two used to undo each other four times a second */
  const b=document.getElementById('opn');if(b){const t=s.open?'🔓 '+L(['เปิดอยู่','Open']):'🔒 '+L(['ปิดอยู่','Closed']);if(b._t!==t){b._t=t;b.textContent=t;b.className=s.open?'opn on':'opn off'}}}
 if((tWalk-=dt)<=0){tWalk=1.2+Math.random()*2.5;const hr=s.clock%24,crowd=hr>=22||hr<6?.2:hr>=19||hr<7?.5:1;   /* fewer people out at night: 20% late night, half in the evening/early morning */
  {const W=people.filter(p=>p.kind=='walk'),cap=Math.max(1,Math.round((typeof Settings!='undefined'&&Settings.st.q=='low'?5:9)*crowd));if(W.length>cap){const far=W.map(p=>[p,p.f.g.position.distanceTo(camera.position)]).filter(a=>a[1]>16&&!seen(a[0].f.g.position.x,a[0].f.g.position.z)).sort((a,b)=>b[1]-a[1])[0];if(far)remove(far[0])}}   /* as night falls, quietly drop walkers far from view */
  if(people.filter(p=>p.kind=='walk').length<Math.max(1,Math.round((typeof Settings!='undefined'&&Settings.st.q=='low'?5:9)*crowd))){const opp=Math.random()<.45,z=opp?-16.95-Math.random()*.3:-6.25-Math.random()*.4,   /* middle of each pavement, clear of shop fronts and the kerb line */from=port(opp,RR(-40,40),0,14,-1),to=port(opp,from.x,9,45),p=spawn('walk',from.x,from.z);go(p,[[from.x,z],[to.x,z],[to.x,to.z]],()=>remove(p))}}
 if((tLook-=dt)<=0){tLook=10+Math.random()*14;if(s.open&&people.filter(p=>p.kind=='look').length<2)browse()}
 let near=false;const BOD=bodies();stepN++;
 for(const p of people.slice()){if(p.gone)continue;const g=p.f.g;p.t+=dt;let moving=false;if(p.ctl){if(nearDoor(g))near=true;continue}
  if(p.path.length){const [tx,tz]=p.path[0],dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);p.v=lerp(p.v==null?p.speed*.4:p.v,p.speed*(p.path.length==1&&p.kind!='walk'?Math.max(.35,Math.min(1,d/.8)):1),Math.min(1,dt*3));const step=p.v*dt;
   if(d<=step||corner(p,g,d,BOD)){if(d<=step){g.position.x=tx;g.position.z=tz}p.path.shift();if(!p.path.length){p.v=p.speed*.4;const f=p.done;p.done=null;f&&f();if(p.gone)continue}}else{if(strayed(p,g,dx/d*step,dz/d*step,T))continue;moving=true;turn(g,stride(p,g,dx,dz,d,step,dt,BOD),dt);if(p.path.length>1||d>.7)giveWay(g,dt,BOD,p)}}
  if(!moving&&p.face!==null)turn(g,p.face,dt);
  if(p.cheer>0)p.cheer-=dt;
  anim(p,dt,moving,{carry:p.carry,run:p.run,cheer:p.cheer>0,wave:(p.wave||p.kind=='cust'&&p.ready)&&!moving});
  if(p.hold>0&&(p.hold-=dt)<=0)p.text='';
  if(p.wait>0&&(p.wait-=dt)<=0){const f=p.after;p.after=null;f&&f()}
  /* ความอดทนของลูกค้าในคิว: หมดแล้วเดินออกจากร้าน */
  if(p.kind=='cust'&&p.ready&&p.pat!=null&&!holdTime()){p.pat-=dt;const mad=p.pat<35;if(mad!=!!p.mad){p.mad=mad;p.mt=0}if(p.pat<=0){p.pat=null;const nm=L(p.cu.name);
   leave(p,L([p.cu.female?'รอนานเกินไปแล้วค่ะ ไปร้านอื่นดีกว่า 😤':'รอนานเกินไปแล้วครับ ไปร้านอื่นดีกว่า 😤','Waited too long — going elsewhere 😤']));
   toast('😤 '+nm+L([' รอนานเกินไปจนเดินออกจากร้าน',' got tired of waiting and left']));s.today.lost++;tone(220,.25,'sawtooth',.04);if(p.gone)continue}}
  if(!p.gone&&Math.abs(g.position.x)<1.7&&g.position.z>-6.4&&g.position.z<-3.6)near=true}
 if(povTick(dt))near=true;if(sellerP.path&&sellerP.path.length&&!sellerP.ctl&&nearDoor(sellerP.f.g))near=true;
 const was=doorOpen;doorOpen+=((near?1:0)-doorOpen)*Math.min(1,dt*6);doors.forEach(d=>d.g.position.x=d.sg*(.55+doorOpen*1.02));
 sigTick(dt);{const pg=pov&&pov.p.f.g,near=pg&&Math.hypot(pg.position.x-BDOOR.x,pg.position.z-BDOOR.z)<1.8;bdOpen+=((near?1:0)-bdOpen)*Math.min(1,dt*5);bdPanel.rotation.y=-bdOpen*1.35}
 for(const c of cars){if(tunnelWait(c,cars,Math.sign(c.v),dt))continue;const dir=Math.sign(c.v),front=c.g.position.x+dir*1.45,stopX=XW.stop[dir>0?0:1],dist=(stopX-front)*dir;if(c.sp==null)c.sp=Math.abs(c.v);
  let want=Math.abs(c.v);if(SIG.st!='car'&&dist>-.2&&dist<12&&!(SIG.st=='yellow'&&dist<1.2))want=Math.max(0,Math.min(want,(dist-.1)*1.3));
  for(const o of cars){if(o===c||Math.sign(o.v)!==dir)continue;const gap=(o.g.position.x-c.g.position.x)*dir;if(gap>0&&gap<9)want=Math.min(want,Math.max(0,(gap-3.6)*1.1))}   /* keep a gap to the car ahead */
  if(pov&&!pov.dead){const q=pov.p.f.g.position,gap=(q.x-c.g.position.x)*dir;if(Math.abs(q.z-c.g.position.z)<1.4&&gap>-1.6&&gap<11)want=Math.min(want,Math.max(0,(gap-4.2)*1.1))}   /* and to the player in the lane, on foot or on a bicycle. Only stepping out right under the bumper still ends in a crash */
  c.sp+=(want-c.sp)*Math.min(1,dt*(want<c.sp?3.5:1.2));c.g.position.x+=dir*c.sp*dt;const W=c.g.children[0].userData.wheels;if(W)for(const w of W)w.rotation.z-=c.sp*dt/.3;if(Math.abs(c.g.position.x)>75){c.g.position.x=-dir*75;c.wait=restTime()}}   /* wraps inside the dark end tunnels */

 if((cullT-=dt)<=0){cullT=.3;const c=camera.position;ZONES.forEach(z=>{z.g.visible=Math.hypot(c.x-z.x,c.z-z.fz)<27});KEEPERS.forEach(k=>{k.f.g.visible=k.ctl||!(k.day&&isNight())&&k.f.g.position.distanceTo(c)<22});DIST.forEach(o=>{o.visible=Math.hypot(c.x-o.position.x,c.z-o.position.z)<36});people.forEach(p=>{if(p.kind=='walk'&&!p.ctl)p.f.g.visible=Math.hypot(c.x-p.f.g.position.x,c.z-p.f.g.position.z)<45})}   /* far shops: skip their insides and staff (fog hides them anyway) */
 KEEPERS.forEach(k=>{if(k.ctl||!k.f.g.visible)return;k.t+=dt;anim(k,dt,false,k.o||{})});
 sellerP.t+=dt;if(!sellerP.ctl){const g=sellerP.f.g;if(sellerP.path&&sellerP.path.length){const [tx,tz]=sellerP.path[0],dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz),st=1.5*dt;
  if(d<=st){g.position.x=tx;g.position.z=tz;sellerP.path.shift()}else{g.position.x+=dx/d*st;g.position.z+=dz/d*st;turn(g,Math.atan2(dx,dz),dt)}anim(sellerP,dt,true)}
  else{turn(g,Math.PI,dt);anim(sellerP,dt,false,{type:Math.sin(T*.3)>.2})}}}
const holdTime=()=>!s.started||(typeof Arcade!='undefined'&&Arcade.isOpen)||(typeof Menu!='undefined'&&Menu.isOpen)||$('cz').className=='on';
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function turn(g,a,dt){let d=a-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*6)}
function bubbles(){const on=s.view=='shop',w=cvW,h=cvH,placed=[];
 for(const p of people){let html=p.text;if(p.kind=='cust'&&p.ready){const pc=p.pat!=null?Math.max(0,p.pat/p.patMax):1,urg=p.pat!=null&&p.pat<25;html=`<b>${L(p.cu.name)}</b>${urg?' 😤':''}<br>💬 ${L(K.uses[p.cu.use].n)}<br>${L(!p.cu.job?['งบ','Budget']:p.cu.job.kind=='repair'?['ค่าซ่อม','Repair fee']:['ค่าแรง','Labour'])} <em>${baht(p.cu.budget)}</em>${p.pat!=null?`<div class="pbar"><i style="width:${Math.round(pc*100)}%;background:${pc>.5?'#22c55e':pc>.25?'#f59e0b':'#ef4444'}"></i></div><small class="pt">⏳ ${L(['จะออกจากร้านใน','leaves in'])} ${mmss(p.pat)}</small>`:''}`}
  if(!on||!html||(view=='outside'&&p.f.g.position.z>-5&&p.kind!='soi')||pov&&pov.p.f.g.position.distanceTo(p.f.g.position)>12){   /* out for a walk: only the talk of people close by */if(p.bubble)p.bubble.style.display='none';continue}
  if(!p.bubble){p.bubble=document.createElement('div');p.bubble.onclick=()=>{if(p.kind=='cust'&&p.ready)talk(p)};layer().appendChild(p.bubble)}
  const b=p.bubble,cls='bubble'+(p.kind=='cust'?' ask':'')+(p.kind=='cust'&&p.ready&&p.pat!=null&&p.pat<25?' urgent':'');if(b.className!=cls)b.className=cls;if(b._h!==html){b._h=html;b.innerHTML=html}
  v.set(p.f.g.position.x,(p.top||2.12)*p.f.g.scale.y,p.f.g.position.z).project(camera);let x=(v.x+1)/2*w,y=(1-v.y)/2*h;const vis=v.z<1&&x>0&&x<w&&y>0;b.style.display=vis?'block':'none';if(!vis)continue;
  const bw=b.offsetWidth,bh=b.offsetHeight;x=clamp(x,bw/2+4,w-bw/2-4);y=Math.max(y,bh+4);
  for(let n=0;n<6;n++){const hit=placed.find(r=>Math.abs(r.x-x)<(r.w+bw)/2&&y>r.y-r.h-4&&y-bh<r.y+4);if(!hit)break;
   if(hit.y-hit.h-8-bh>0)y=hit.y-hit.h-8;else x=clamp(x<hit.x?hit.x-(hit.w+bw)/2-6:hit.x+(hit.w+bw)/2+6,bw/2+4,w-bw/2-4)}
  placed.push({x,y,w:bw,h:bh});b.style.left=x+'px';b.style.top=y+'px'}}
let shadowTick=0;
/* who is outside the picture: their walk goes on, but nobody moves their arms and legs until they can be seen */
const VF=new THREE.Frustum(),VM=new THREE.Matrix4(),VS=new THREE.Sphere(new THREE.Vector3(),1.5);
const unseen=p=>{if(!pov||p.ctl||!p.f.skinned)return false;const q=p.f.g.position,c=camera.position;if(Math.hypot(q.x-c.x,q.z-c.z)<7)return false;VS.center.set(q.x,q.y+1,q.z);return!VF.intersectsSphere(VS)};
/* the shadow pass redraws most of the street: refresh it every 3rd frame */
function draw(){camera.updateMatrixWorld();faceClouds(camera);VF.setFromProjectionMatrix(VM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=shadowTick++%Shop.shadowEvery==0;shadeM.visible=ren.shadowMap.enabled;if(Shop.joined)Shop.joined(VF,ren.shadowMap.enabled&&ren.shadowMap.needsUpdate);ren.render(scene,camera);ren.shadowMap.autoUpdate=true}
function frame(){if(pov&&s.view=='shop'){povCam();draw();return}roof();   /* every time: the park hides the street and brings all of it back, also when the walk ended in there */
 if(camera.fov!=42){camera.fov=42;camera.updateProjectionMatrix()}for(const k of ['r','th','ph'])cur[k]+=(goal[k]-cur[k])*.1;for(let i=0;i<3;i++)cur.t[i]+=(goal.t[i]-cur.t[i])*.1;
 const tall=view=='inside'?Math.max(0,.8-camera.aspect):0,rr=cur.r*Math.max(1,tall?Math.min(1.7,1.35/camera.aspect):1.35/camera.aspect),ph=cur.ph-tall*1.1,sp=Math.sin(ph);   /* a tall phone picture looks down more, so the shop fills it and not the lawn behind */
 camera.position.set(cur.t[0]+rr*sp*Math.sin(cur.th),cur.t[1]+rr*Math.cos(ph),cur.t[2]+rr*sp*Math.cos(cur.th));camera.lookAt(cur.t[0],cur.t[1],cur.t[2]);draw()}
/* draw-call saver: static boxes/planes/wires that look identical become one mesh. Set userData.live on any mesh that changes later.
   Runs once, before realism.js adds its toggleable decor. */
function bake(par,same){const by=new Map();par.children.slice().forEach(o=>{const m=o.material;if(!o.isMesh||o.children.length||!o.visible||o.userData.live||Array.isArray(m)||m.transparent||!same&&(m.type!='MeshStandardMaterial'||!o.userData.pr&&!/^(Box|Plane|Tube)/.test(o.geometry.type)))return;
 const k=same?m.uuid+o.castShadow:[m.color.getHex(),m.map&&m.map.uuid,m.emissive.getHex(),m.emissiveMap&&m.emissiveMap.uuid,m.emissiveIntensity,m.roughness,m.metalness,m.side,m.vertexColors,o.castShadow,o.receiveShadow].join();   /* same: only merge meshes sharing one material object */by.has(k)?by.get(k).push(o):by.set(k,[o])});
 by.forEach(list=>{if(list.length<2)return;const a={position:[],normal:[],uv:[]};if(list[0].material.vertexColors)a.color=[];list.forEach(o=>{o.updateMatrix();const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);for(const n in a){const v=q.attributes[n].array;for(let i=0;i<v.length;i++)a[n].push(v[i])}q.dispose();par.remove(o)});
  const geo=new THREE.BufferGeometry();for(const n in a)geo.setAttribute(n,new THREE.Float32BufferAttribute(a[n],n=='uv'?2:3));const M=new THREE.Mesh(geo,list[0].material);M.castShadow=list[0].castShadow;M.receiveShadow=list[0].receiveShadow;par.add(M)})}
[scene,upper,...ZONES.map(z=>z.g)].forEach(p=>bake(p));
/* upload every shader and texture once (behind the menu) instead of freezing the first time something comes into view */
function warm(then){faceClouds(camera);Ahead.ask([scene],scene,camera,()=>{if(Perf.cull)Perf.cull.reset();const off=[],up=upper.visible;upper.visible=true;scene.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;off.push(o)}});ren.render(scene,camera);off.forEach(o=>o.frustumCulled=true);upper.visible=up;then&&then()})}
return{ownObst:OBST,jerseyTex,twoFaced,lamps,bake,PRODS,product,pcModel,canStand,giveWay,stride,corner,bodies,strayed,renav,port,tunnelWait,restTime,spawn,remove,animals,pigeons,get occ(){return OCC},intMats,houseMats,SWING,SWAY,DIST,trees,infoBoxes:()=>infoBox.l||[],shadowEvery:4,setMood,infoBox,browse,get cam(){return camera},unglow:g=>g.traverse(o=>{if(o.material)NPCM.delete(o.material)}),addObst:(x,z,r)=>SOB.push([x,z,r]),get sig(){return SIG.st},XW,get cars(){return cars},get sob(){return SOB},warm,anim,goWorkshop,fromWorkshop,respawn,pressCross,get nearBtn(){return !!nearBtn()},get nearPharm(){return !!nearPharm()},heal,hurtFX,figure,randomLook,get nearCab(){const c=nearCab();return c&&c.id},camBtn,enterPOV,exitPOV,togglePOV,get pov(){return pov},newDay,toggleOpen,closeShop,isNight,get hhmm(){return hhmm()},get everyone(){return[...people,sellerP,...KEEPERS]},scene,camera,update,frame,bubbles,queue,arrive,accept,decline,deliver,clear,setView,get view(){return view},people,get zones(){return ZONES},alleys:ALLEYS,door:BDOOR,home:SELL_HOME}})();
