/* bench.js — ของเล่นบนโต๊ะประกอบ + ลาย texture ของฮาร์ดแวร์ตามค่าย + เอฟเฟกต์
   ลูกเล่น: เป็ดยางให้คำใบ้, แก้วกาแฟเร่งไขควง, โคมไฟ, จับเวลาทำสถิติ, ชื่อชิ้นส่วนเมื่อชี้,
   ประกายตอนติดตั้ง, พลุกระดาษตอนเปิดติด, มุมมองลมในเคส, หมุนโชว์, ถ่ายรูป */
const Bench=(()=>{
const FT=World.FT,pick=a=>a[Math.random()*a.length|0];
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* แผ่นลายที่แปะบนผิวชิ้นส่วน (พิกัด 2 มิติแบบเดียวกับ game.js) */
function decal(par,x,y,w,h,z,cw,ch,o={}){const c=canvas(cw,ch),t=new THREE.CanvasTexture(c);t.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w/100,h/100),new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.45,metalness:.25,transparent:true},o)));
 m.position.copy(V3(x+w/2,y+h/2,z));m.receiveShadow=true;par.add(m);return{c,x:c.getContext('2d'),t,m}}
const paint=(d,fn)=>{fn(d.x,d.c.width,d.c.height);d.t.needsUpdate=true};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const txt=(x,t,a,b,font,col,al='left',max)=>{x.font=font;x.fillStyle=col;x.textAlign=al;x.textBaseline='middle';x.fillText(t,a,b,max)};

/* ---------- ลายชิ้นส่วน ---------- */
const GPUC={NVIDIA:'#76b900',AMD:'#e4252c',Intel:'#1a8cff'};
const MBC={ASUS:['#1f2229','#00c8ff'],MSI:['#241315','#ff3a46'],Gigabyte:['#13213a','#ff8a1f'],ASRock:['#163a31','#45e0c8']};
const RAMC={Kingston:['#1b1d22','#e1251b','#fff'],Corsair:['#111214','#f2c200','#f2c200'],'G.Skill':['#c9ccd2','#c8102e','#1b1d22']};
const gpuD=decal(grp.gpu,288,256,262,50,.528,1024,196);
const cpuD=decal(grp.cpu,376,96,48,48,.248,256,256,{metalness:.7,roughness:.3,transparent:false});
const psuD=decal(grp.psu,268,452,136,84,.603,340,210);
const ssdD=decal(grp.nvme,332,207,84,14,.208,512,86);
const chipD=decal(grp.mobo,450,310,45,35,.243,180,140,{metalness:.6,roughness:.35});
const vrmD=decal(grp.mobo,330,100,28,60,.253,112,240,{metalness:.6,roughness:.35});
const ramC=canvas(64,384),ramT=new THREE.CanvasTexture(ramC),ramMat=new THREE.MeshStandardMaterial({map:ramT,roughness:.35,metalness:.55});
[1,2,3,4].forEach(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.14,.86),ramMat);m.position.copy(V3(471,127,.473));grp['ram'+i].add(m)});
const pcbC=canvas(520,620),pcbTex=new THREE.CanvasTexture(pcbC);pcbTex.anisotropy=4;
/* ถาดเคส: รูระบายและช่องร้อยสาย */
{const c=canvas(660,552),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,660,552);
 x.fillStyle='rgba(0,0,0,.22)';for(let r=0;r<10;r++)for(let i=0;i<5;i++){x.beginPath();x.arc(40+i*14+(r%2)*7,40+r*14,4,0,7);x.fill()}
 x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=3;[[455,190,40,60],[455,20,40,40],[455,240,40,50],[455,420,40,70]].forEach(([a,b,w,h])=>{rr(x,a,b,w,h,12);x.stroke()});
 x.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<14;i++)x.fillRect(560+((i%2)*18),60+i*30,12,22);
 x.fillStyle='rgba(255,255,255,.5)';x.font='bold 18px "Sign Mitr",system-ui';x.fillText('CABLE MANAGEMENT',30,530);
 const t=new THREE.CanvasTexture(c);st0.children[0].material.map=t;st0.children[0].material.needsUpdate=true}
cpuS.visible=false;psuS.visible=false;gpuS.visible=false;
const nm=x=>Array.isArray(x.nm)?x.nm[1]:x.nm;
function skin(){const p=spec(),c=K.get(p.cpu),m=K.get(p.mb),r=K.get(p.ram),g=p.gpu?K.get(p.gpu):null,ps=K.get(p.psu),sd=K.get(p.ssd);
 /* เมนบอร์ด */
 const [bg,ac]=MBC[m.br]||MBC.ASUS;paint({x:pcbC.getContext('2d'),c:pcbC,t:pcbTex},(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(212,175,90,.28)';x.lineWidth=1.5;for(let i=0;i<70;i++){let a=(i*137)%w,b=(i*89)%h;x.beginPath();x.moveTo(a,b);a+=((i%5)-2)*36;x.lineTo(a,b);b+=((i%7)-3)*30;x.lineTo(a+20,b);x.stroke()}
  x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<w;i+=26)x.fillRect(i,0,1,h);
  x.fillStyle=ac;x.globalAlpha=.85;x.fillRect(0,h-10,w,4);x.fillRect(w-10,0,4,h);x.globalAlpha=1;
  const lab=(t,a,b,s=13)=>txt(x,t,a,b,`bold ${s}px system-ui`,'rgba(255,255,255,.75)');
  lab('DIMM_A1  A2  B1  B2',330,30);lab('M2_1  PCIe 4.0',60,372);lab('PCIE_X16',20,446);lab('CPU_FAN',8,140);lab('ATX_PWR',w-80,330);
  [[170,40],[260,40],[170,230],[260,230],[140,90],[290,90]].forEach(([a,b])=>{for(let k=0;k<4;k++){x.fillStyle=k%2?'#8a8f99':'#2b2e35';x.beginPath();x.arc(a+k*11,b,4.5,0,7);x.fill()}});
  txt(x,m.br.toUpperCase(),20,590,`900 40px ${FT}`,ac);txt(x,nm(m),20,560,'bold 18px system-ui','rgba(255,255,255,.8)')});
 pcbM.material.map=pcbTex;pcbM.material.color.set(0xffffff);pcbM.material.needsUpdate=true;
 paint(chipD,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#5b616c');gr.addColorStop(1,'#1d2026');x.fillStyle=gr;x.fillRect(0,0,w,h);x.strokeStyle=ac;x.lineWidth=5;x.beginPath();x.moveTo(0,h*.75);x.lineTo(w*.4,h*.75);x.lineTo(w*.55,h*.25);x.lineTo(w,h*.25);x.stroke();txt(x,m.br.toUpperCase(),w/2,h*.5,`900 30px ${FT}`,'#fff','center',w-10)});
 paint(vrmD,(x,w,h)=>{x.fillStyle='#2a2e36';x.fillRect(0,0,w,h);for(let i=0;i<12;i++){x.fillStyle=i%2?'#454b56':'#1e2128';x.fillRect(0,i*20,w,12)}x.fillStyle=ac;x.fillRect(w-14,0,6,h)});
 /* ซีพียู */
 paint(cpuD,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#e9edf3');gr.addColorStop(.5,'#a9b0bb');gr.addColorStop(1,'#d7dce4');x.fillStyle=gr;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=3;rr(x,12,12,w-24,h-24,24);x.stroke();
  const intel=c.br=='Intel',mod=nm(c).replace(/^(Core|Ryzen) /,'');
  txt(x,intel?'intel':'AMD',w/2,72,intel?`italic bold 52px system-ui`:'900 50px system-ui',intel?'#0a6ecf':'#111','center');
  txt(x,intel?'CORE':'RYZEN',w/2,128,'900 38px system-ui',intel?'#333':'#d8232a','center');txt(x,mod,w/2,180,'bold 30px ui-monospace,monospace','#333','center',w-30);
  if(!intel){x.fillStyle='#111';x.beginPath();x.moveTo(w-46,30);x.lineTo(w-22,30);x.lineTo(w-22,54);x.closePath();x.fill()}});
 /* แรม */
 const [rb,ra,rt]=RAMC[r.br]||RAMC.Kingston;{const x=ramC.getContext('2d'),w=64,h=384;x.fillStyle=rb;x.fillRect(0,0,w,h);
  x.fillStyle=ra;x.beginPath();x.moveTo(0,h*.62);x.lineTo(w,h*.5);x.lineTo(w,h*.58);x.lineTo(0,h*.7);x.fill();
  x.save();x.translate(w/2,h*.3);x.rotate(-Math.PI/2);txt(x,nm(r).split(' DDR')[0].toUpperCase(),0,0,`900 26px system-ui`,rt,'center',h*.55);x.restore();
  x.save();x.translate(w/2,h*.86);x.rotate(-Math.PI/2);txt(x,'DDR'+r.type[1]+' '+r.gb+'GB',0,0,'bold 17px system-ui',rt,'center');x.restore();ramT.needsUpdate=true}
 /* การ์ดจอ */
 if(g){const col=GPUC[g.br]||'#fff',series=nm(g).replace(/ \d+GB$/,'').replace(/^(GeForce|Radeon|Arc) /,''),fam=g.br=='NVIDIA'?'GEFORCE':g.br=='AMD'?'RADEON':'ARC';
  paint(gpuD,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e333d');gr.addColorStop(1,'#15181e');x.fillStyle=gr;x.fillRect(0,0,w,h);
   x.fillStyle=col;[[0,.18],[.2,.08]].forEach(([o,k])=>{x.globalAlpha=.9;x.beginPath();x.moveTo(w*(.02+o),0);x.lineTo(w*(.02+o+k),0);x.lineTo(w*(o+k-.04),h);x.lineTo(w*(o-.06),h);x.fill()});x.globalAlpha=1;
   x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(w*.3+i*40,0);x.lineTo(w*.25+i*40,h);x.stroke()}
   x.fillStyle=col;x.fillRect(0,h-8,w,8);txt(x,fam,w-18,h*.32,`900 34px ${FT}`,col,'right');txt(x,series,w-18,h*.68,'900 46px system-ui','#fff','right',w*.3)})}
 /* PSU */
 const tier=/Gold/.test(nm(ps))?['GOLD','#e8b931']:/Bronze/.test(nm(ps))?['BRONZE','#c27a3a']:['STANDARD','#cfd5dd'];
 paint(psuD,(x,w,h)=>{x.fillStyle='#14161b';rr(x,4,4,w-8,h-8,14);x.fill();x.strokeStyle='#ffffff30';x.lineWidth=3;x.stroke();
  txt(x,ps.br.toUpperCase(),20,40,`900 30px ${FT}`,'#fff','left',w-40);txt(x,ps.w+'W',20,108,'900 64px system-ui','#fff');
  x.fillStyle=tier[1];x.beginPath();x.arc(w-62,130,48,0,7);x.fill();txt(x,'80',w-62,112,'900 30px system-ui','#111','center');txt(x,'PLUS',w-62,138,'bold 16px system-ui','#111','center');txt(x,tier[0],w-62,158,'bold 12px system-ui','#111','center');
  txt(x,'AC 220-240V · 50/60Hz',20,175,'14px system-ui','#9aa3b2')});
 /* SSD */
 paint(ssdD,(x,w,h)=>{x.fillStyle='#0d0f13';x.fillRect(0,0,w,h);x.fillStyle=sd.br=='Samsung'?'#1f6fe0':sd.br=='WD'?'#e0e0e0':'#e1251b';x.fillRect(0,0,24,h);
  txt(x,sd.br.toUpperCase(),40,h/2,`900 40px ${FT}`,'#fff');txt(x,(sd.gb>=1000?sd.gb/1000+'TB':sd.gb+'GB')+' NVMe',w-12,h/2,'bold 30px system-ui','#9fe','right')})}

/* ---------- ของตกแต่งห้องให้มีสีสัน ---------- */
const deco=[];
{const c=canvas(1024,200),x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.font=`900 120px ${FT}`;x.shadowColor='#fff';x.shadowBlur=26;x.strokeStyle='#fff';x.lineWidth=10;x.strokeText('PC BUILD LAB',512,104);x.shadowBlur=0;x.fillStyle='#ffffffcc';x.fillText('PC BUILD LAB',512,104);
 const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),p=new THREE.Mesh(new THREE.PlaneGeometry(8,1.56),m);p.position.set(0,7.3,-11.85);p.scale.setScalar(.8);sc.add(p);deco.push({m,o:0,k:'neon'})}
{const c=canvas(512,512),x=c.getContext('2d');['#4fd1c5','#f5b942','#e5484d','#7c5cff','#2a6fdb','#5ee08a','#ff7aa8'].forEach((col,i)=>{x.fillStyle=col;x.beginPath();x.arc(256,256,250-i*34,0,7);x.fill()});
 const rug=new THREE.Mesh(new THREE.CircleGeometry(7,48),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(0,-6.98,5.5);rug.receiveShadow=true;sc.add(rug)}
const TOP=-2.78,toys={};
const mesh=(geo,col,par,x,y,z,o={})=>{const m=new THREE.Mesh(geo,col.isMaterial?col:M(col,0,Object.assign({roughness:.5},o)));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
/* กล่องอะไหล่สีสด */
{const g=new THREE.Group();g.position.set(6.6,TOP,-4);g.rotation.y=-.2;sc.add(g);
 [[0xe5484d,'CPU'],[0x2a6fdb,'RAM'],[0xf5b942,'SSD'],[0x5ee08a,'FAN']].forEach(([col,t],i)=>{const c=canvas(128,64),x=c.getContext('2d');x.fillStyle='#'+col.toString(16).padStart(6,'0');x.fillRect(0,0,128,64);txt(x,t,64,34,'900 34px system-ui','#fff','center');
  const side=M(col),front=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.5});mesh(new THREE.BoxGeometry(1.1,.5,.8),[side,side,side,side,front,side],g,(i%2)*1.15,.25+Math.floor(i/2)*.52,0)})}
/* โคมไฟ */
{const g=toys.lamp=new THREE.Group();g.position.set(-5.4,TOP,-3.7);g.rotation.y=.45;sc.add(g);
 mesh(new THREE.CylinderGeometry(.5,.55,.14,24),0x4fd1c5,g,0,.07,0,{metalness:.4});
 const a1=mesh(new THREE.CylinderGeometry(.06,.06,2.4,10),0xd9dde4,g,0,1.25,0,{metalness:.7});a1.rotation.z=-.25;a1.position.x=.3;
 const a2=mesh(new THREE.CylinderGeometry(.05,.05,1.9,10),0xd9dde4,g,1.05,2.6,0,{metalness:.7});a2.rotation.z=-1.25;
 const head=new THREE.Group();head.position.set(1.95,2.85,0);head.rotation.z=-.9;g.add(head);
 mesh(new THREE.ConeGeometry(.5,.7,24,1,true),0x4fd1c5,head,0,0,0,{side:THREE.DoubleSide,metalness:.3});
 const bulb=mesh(new THREE.SphereGeometry(.2,14,10),new THREE.MeshBasicMaterial({color:0x555555}),head,0,-.2,0);
 const sp=new THREE.SpotLight(0xffe2b0,0,22,.55,.6,1.2);sp.position.set(-2.6,1.9,-2.2);sc.add(sp);sp.target.position.set(.2,.2,.2);sc.add(sp.target);
 g.userData={bulb,sp,on:false}}
/* แก้วกาแฟ */
const steam=[];
{const g=toys.mug=new THREE.Group();g.position.set(-4.6,TOP,3.0);g.rotation.y=-.6;sc.add(g);
 const c=canvas(256,96),x=c.getContext('2d');x.fillStyle='#c0392b';x.fillRect(0,0,256,96);txt(x,'☕ BUILD',128,50,'900 40px system-ui','#fff','center');
 mesh(new THREE.CylinderGeometry(.3,.27,.62,22),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.4}),g,0,.31,0);
 mesh(new THREE.TorusGeometry(.17,.05,8,16),0xc0392b,g,.33,.34,0);mesh(new THREE.CircleGeometry(.27,20),0x3b2314,g,0,.58,0).rotation.x=-Math.PI/2;
 for(let i=0;i<4;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,opacity:0,depthWrite:false}));sp.scale.set(.35,.35,1);g.add(sp);steam.push({sp,t:i*.6})}}
/* เป็ดยาง (ช่วยดีบัก) */
{const g=toys.duck=new THREE.Group();g.position.set(-5.7,TOP,2.15);g.rotation.y=.75;sc.add(g);const y=0xffd319;
 const b=mesh(new THREE.SphereGeometry(.42,18,14),y,g,0,.36,0);b.scale.set(1.25,.85,1);mesh(new THREE.SphereGeometry(.27,16,12),y,g,.32,.82,0);
 const bk=mesh(new THREE.ConeGeometry(.1,.26,10),0xff8a1f,g,.62,.78,0);bk.rotation.z=-Math.PI/2;
 [-.12,.12].forEach(z=>mesh(new THREE.SphereGeometry(.045,8,6),0x111111,g,.48,.9,z));mesh(new THREE.ConeGeometry(.16,.3,10),y,g,-.5,.55,0).rotation.z=.9}
/* ถาดแม่เหล็กใส่สกรู */
{const g=new THREE.Group();g.position.set(-5.5,TOP,-.7);sc.add(g);mesh(new THREE.CylinderGeometry(.55,.48,.12,6),0xe5484d,g,0,.06,0,{metalness:.5});
 for(let i=0;i<7;i++)mesh(new THREE.CylinderGeometry(.045,.045,.05,8),0xcfd3da,g,Math.cos(i)*.3,.14,Math.sin(i*1.7)*.28,{metalness:.9})}

/* ---------- ลูกเล่น ---------- */
const st={turn:false,air:false,lamp:false};
let boost=0,coffeeCD=0,duckHop=0,shake=0;
const TIPS=[['จับการ์ดจอที่ขอบ อย่าแตะหน้าสัมผัสสีทอง','Hold cards by the edges, never the gold contacts'],['ทาซิลิโคนเท่าเม็ดถั่วตรงกลางซีพียูก็พอ','A pea-sized dot of paste is enough'],['ร้อยสายไปด้านหลังถาด คะแนนจัดสายจะขึ้นเต็ม','Route cables behind the tray for a full cable score'],['พัดลมหน้าดูดลมเข้า พัดลมหลังเป่าลมออก','Front fans pull air in, rear fan pushes it out'],['แรม 2 แท่งได้ Dual Channel เร็วกว่าแท่งเดียว','Two RAM sticks run in dual channel'],['ก่อนจับชิ้นส่วน แตะโลหะเพื่อคายไฟฟ้าสถิต','Touch metal first to discharge static'],['การ์ดจอแรงๆ ต้องเสียบสาย PCIe ด้วย ไม่งั้นจอไม่ติด','Big GPUs need the PCIe cable or there is no picture'],['ถ้าเปิดไม่ติด ดูรหัส POST บนจอ จะบอกว่าลืมอะไร','If it will not boot, read the POST code']];
function duck(){duckHop=.6;[1400,1100,900].forEach((f,i)=>tone(f,.07,'square',.04,i*.06));
 const st_=s.job?steps():[],i=st_.findIndex(x=>!x[1]());
 say(i>=0&&Math.random()<.6?['🦆 ก๊าบ! ขั้นต่อไป: '+st_[i][0][0],'🦆 Quack! Next: '+st_[i][0][1]]:(t=>['🦆 ก๊าบ! '+t[0],'🦆 Quack! '+t[1]])(pick(TIPS)))}
function coffee(){if(coffeeCD>0){say([`☕ ยังร้อนอยู่ รออีก ${Math.ceil(coffeeCD)} วินาที`,`☕ Still too hot — wait ${Math.ceil(coffeeCD)}s`]);tone(200,.1);return}
 boost=20;coffeeCD=60;window.screwBoost=2.2;[300,260,320].forEach((f,i)=>tone(f,.12,'sine',.05,i*.14));say(['☕ สดชื่น! ขันสกรูเร็วขึ้น 2 เท่า 20 วินาที','☕ Refreshed! Screws go 2× faster for 20s']);ui()}
function lamp(on=!st.lamp){st.lamp=on;const u=toys.lamp.userData;u.sp.intensity=on?1.6:0;u.bulb.material.color.set(on?0xfff2cc:0x555555);tone(on?900:600,.04,'square',.04);ui()}
function toggle(k){if(k=='lamp')return lamp();st[k]=!st[k];if(k=='air'&&st.air&&!s.pw)say(['💨 เปิดเครื่องก่อน จึงจะเห็นลมไหลในเคส','💨 Power on to see the airflow']);if(k=='turn'&&st.turn)say(['🔄 โหมดโชว์ — ลากหน้าจอเพื่อหยุด','🔄 Showcase — drag to stop']);ui()}
function photo(){ren.render(sc,cam);let url;try{url=cv.toDataURL('image/png')}catch(e){return}
 tone(1800,.03,'square',.05);tone(900,.06,'square',.05,.05);const f=$('flash');f.className='on';setTimeout(()=>f.className='',250);
 const name='my-pc-build-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.png';
 modal(`<b>📸 ${L(['รูปเครื่องของคุณ','Your build photo'])}</b><img class="shot" src="${url}" alt="build photo"><div class="center"><a class="btnl go" href="${url}" download="${name}">⬇ ${L(['บันทึกรูป','Save picture'])}</a> <button onclick="unmodal()">${L(['ปิด','Close'])}</button></div><small class="mu">${L(['ถ้ากดบันทึกไม่ได้ ให้คลิกขวา/กดค้างที่รูปแล้วเลือกบันทึก','If saving is blocked, right-click / long-press the picture'])}</small>`,true)}
function buttons(){const b=(k,ic,n,on)=>`<button class="${on?'on':''} fun" onclick="Bench.${k}">${ic} ${L(n)}</button>`;
 return `<span class="sep"></span>`+b("toggle('turn')",'🔄',['หมุนโชว์','Showcase'],st.turn)+b("toggle('air')",'💨',['ลมในเคส','Airflow'],st.air)+b("toggle('lamp')",'💡',['โคมไฟ','Lamp'],st.lamp)+b('photo()','📸',['ถ่ายรูป','Photo'],0)+b('coffee()','☕',boost>0?[`เร่ง ${Math.ceil(boost)}s`,`Boost ${Math.ceil(boost)}s`]:['กาแฟ','Coffee'],boost>0)+b('duck()','🦆',['ขอคำใบ้','Hint'],0)}
/* คลิกของบนโต๊ะ */
let down=null;
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',e=>{if(!down||s.view!='bench'||e.target!=cv)return;const mv=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(mv>6)return;
 const r=ray(e,cam);for(const k of ['duck','mug','lamp'])if(r.intersectObject(toys[k],true).length){k=='duck'?duck():k=='mug'?coffee():lamp();return}});
let mx=0,my=0,over=false;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;over=inCv(e)&&e.target==cv;if(st.turn&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6){st.turn=false;ui()}});

/* ---------- เอฟเฟกต์ ---------- */
const sparks=[];for(let i=0;i<48;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));sp.renderOrder=10;sp.visible=false;sc.add(sp);sparks.push({sp,v:new THREE.Vector3(),l:0})}
function burst(x,y,n=14,col){if(!Settings.st.fx)return;let k=0;for(const p of sparks){if(p.l>0)continue;p.l=.7+Math.random()*.4;p.sp.position.copy(V3(x,y,.7));p.v.set(Math.random()-.5,Math.random()-.2,Math.random()*.6).multiplyScalar(4);p.sp.material.color.setHSL(col??Math.random(),1,.6);p.sp.visible=true;if(++k>=n)break}}
const conf=[],cg=new THREE.PlaneGeometry(.14,.08),cm=[0xff3b5c,0xffd319,0x4fd1c5,0x7c5cff,0x5ee08a,0xff8a1f].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
for(let i=0;i<110;i++){const m=new THREE.Mesh(cg,cm[i%cm.length]);m.visible=false;sc.add(m);conf.push({m,v:new THREE.Vector3(),w:new THREE.Vector3(),l:0})}
function confetti(){if(!Settings.st.fx)return;conf.forEach(c=>{c.l=3+Math.random()*1.5;c.m.position.set(Math.random()*7-3.5,3.2+Math.random(),Math.random()*2);c.v.set(Math.random()*2-1,Math.random()*3+1,Math.random()*1.5);c.w.set(Math.random()*9,Math.random()*9,Math.random()*9);c.m.visible=true})}
/* ลมในเคส: จุดเคลื่อนจากพัดลมหน้า (ขวา) ไปพัดลมหลัง (ซ้ายบน) สีฟ้า→ส้ม */
const AN=180,ag=new THREE.BufferGeometry(),apos=new Float32Array(AN*3),acol=new Float32Array(AN*3),air=[];
ag.setAttribute('position',new THREE.BufferAttribute(apos,3));ag.setAttribute('color',new THREE.BufferAttribute(acol,3));
const airP=new THREE.Points(ag,new THREE.PointsMaterial({size:.11,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));airP.frustumCulled=false;airP.visible=false;sc.add(airP);
for(let i=0;i<AN;i++)air.push({t:Math.random(),lane:i%3,z:.15+Math.random()*.9,j:Math.random()*40-20});
const tc=new THREE.Color();
/* ---------- จับเวลา ---------- */
const tm={inst:null,t:0,run:false,done:false};let best=+(lsGet('pcsim2_best')||0),prevKeys=null,prevBoot=false;
const fmt=t=>{t=Math.floor(t);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const keysNow=()=>{const o=new Set(Object.keys(s.inst));Object.keys(s.cab).forEach(k=>o.add('c:'+k));for(let i=1;i<=s.fn;i++)o.add('f'+i);if(s.led)o.add('led');return o};
function where(k){if(k.startsWith('c:'))return C[k.slice(2)].b;if(k[0]=='f'&&k.length==2)return FS[+k[1]-1];if(k=='led')return[450,30];const z=P[k]&&P[k].z;return z?[z[0]+z[2]/2,z[1]+z[3]/2]:null}
const PARTKEY={cpu:'cpu',mobo:'mb',gpu:'gpu',ram1:'ram',ram2:'ram',ram3:'ram',ram4:'ram',nvme:'ssd',psu:'psu',cooler:'cooler'};
function frame(dt,T){
 deco.forEach(d=>{const h=(T*.06+d.o)%1;d.m.color.setHSL(h,.9,d.k=='neon'?.62:.55)});
 /* ของเล่น */
 if(duckHop>0){duckHop-=dt;const g=toys.duck;g.position.y=TOP+Math.abs(Math.sin(duckHop*16))*.35*duckHop;g.rotation.z=Math.sin(duckHop*30)*.15*duckHop}
 if(boost>0){boost-=dt;if(boost<=0){window.screwBoost=1;say(['☕ หมดแรงกาแฟแล้ว','☕ The coffee wore off']);ui()}}if(coffeeCD>0)coffeeCD-=dt;
 steam.forEach(p=>{p.t=(p.t+dt*.5)%2.4;const k=p.t/2.4;p.sp.position.set(Math.sin(p.t*3)*.08,.7+k*1.1,0);p.sp.material.opacity=(boost>0?.5:.22)*Math.sin(k*Math.PI);p.sp.scale.setScalar(.25+k*.4)});
 if(st.turn)g0.th+=dt*.35;
 /* ประกายตอนติดตั้ง / พลุตอนเปิดติด */
 if(tm.inst!==s.inst){tm.inst=s.inst;tm.t=0;tm.run=false;tm.done=false;prevKeys=keysNow();prevBoot=s.booted}
 const now=keysNow();for(const k of now)if(!prevKeys.has(k)){const w=where(k);if(w)burst(w[0],w[1],16,k.startsWith('c:')?.33:.12)}prevKeys=now;
 if(s.booted&&!prevBoot){confetti();if(tm.run&&!tm.done){tm.done=true;if(!s.autoBuilt&&(!best||tm.t<best)){const had=best;best=tm.t;lsSet('pcsim2_best',String(best));if(typeof Online!='undefined')Online.score();if(had)toast('🏆 '+L(['สถิติใหม่! ประกอบเสร็จใน ','New record! Built in '])+fmt(best))}}}prevBoot=s.booted;
 for(const p of sparks){if(p.l<=0)continue;p.l-=dt;p.v.y-=dt*5;p.sp.position.addScaledVector(p.v,dt);p.sp.scale.setScalar(.35*Math.max(0,p.l));if(p.l<=0)p.sp.visible=false}
 for(const c of conf){if(c.l<=0)continue;c.l-=dt;c.v.y-=dt*3.2;c.v.multiplyScalar(1-dt*.6);c.m.position.addScaledVector(c.v,dt);c.m.rotation.x+=c.w.x*dt;c.m.rotation.y+=c.w.y*dt;if(c.l<=0||c.m.position.y<-2.9)c.m.visible=false,c.l=0}
 /* ลม */
 airP.visible=st.air&&s.pw;if(airP.visible){const lanes=[100,220,340],sp=.22+.08*s.fn;
  air.forEach((a,i)=>{a.t+=dt*sp*(.8+(i%5)*.1);if(a.t>1)a.t-=1;const t=a.t,u=1-t,y0=lanes[a.lane]+a.j,mxp=430,myp=y0*.6+60,x=u*u*745+2*u*t*mxp+t*t*170,y=u*u*y0+2*u*t*myp+t*t*(110+a.j*.5),v=V3(x,y,a.z);
   apos[i*3]=v.x;apos[i*3+1]=v.y;apos[i*3+2]=v.z;tc.setHSL(.55-.5*t,1,.55);acol[i*3]=tc.r;acol[i*3+1]=tc.g;acol[i*3+2]=tc.b});
  ag.attributes.position.needsUpdate=true;ag.attributes.color.needsUpdate=true}
 /* เวลา */
 if(s.job&&!s.panelOn&&!tm.run&&!s.booted)tm.run=true;if(tm.run&&!tm.done&&!s.booted)tm.t+=dt;
 const te=$('timer'),show=!!s.job;te.style.display=show?'block':'none';if(show){const jl=s.job.mode=='shop'&&s.job.left!=null&&!s.booted?s.job.left:null;te.classList.toggle('urgent',jl!=null&&jl<60);const h=`${jl!=null?'⏳ '+L(['เหลือ ','left '])+fmt(Math.max(0,jl))+' · ':''}⏱ ${fmt(tm.t)}${best?` · 🏆 ${fmt(best)}`:''}${boost>0?` · ☕ ${Math.ceil(boost)}s`:''}`;if(te.textContent!=h)te.textContent=h}
 /* ชื่อชิ้นส่วนเมื่อชี้ */
 const tip=$('tip');let name='';
 if(over&&!s.drag&&!(s.hold&&s.hold.id)&&!s.panelOn&&!s.rear&&s.job&&!PC.isOpen&&!Menu.isOpen){const k=ORDK.find(k=>s.inst[k]&&inZ(P[k].z,s.pt,0));
  if(k){const x=K.get(spec()[PARTKEY[k]]);if(x)name=`${P[k].e} ${x.name}${k.startsWith('ram')?' · DDR'+x.type[1]:''}${k.startsWith('ram')||k=='gpu'||k=='cpu'?'':''}`}}
 if(name){if(tip.textContent!=name)tip.textContent=name;tip.style.display='block';tip.style.left=mx+14+'px';tip.style.top=my+14+'px'}else tip.style.display='none'}
function hide(){$('timer').style.display='none';$('tip').style.display='none';airP.visible=false}
return{skin,frame,hide,buttons,toggle,photo,coffee,duck,burst,confetti,st}})();
/* ทาลายชิ้นส่วนใหม่ทุกครั้งที่สเปคเปลี่ยน */
{const base=applyOrder;applyOrder=function(){base();Bench.skin()}}
