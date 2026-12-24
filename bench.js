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
const gpuD=decal(grp.gpu,291,262.5,255,35,1.0125,1024,136);
const cpuD=decal(grp.cpu,380,100,40,40,.2632,256,256,{metalness:.7,roughness:.3,transparent:false});
const psuD=decal(grp.psu,306,453,198,84,.834,500,212);
const ssdD=decal(grp.nvme,350,208.5,64,11,.2712,512,86);
const chipD=decal(grp.mobo,449,308,48,36,.2362,180,140,{metalness:.6,roughness:.35});
const vrmD=decal(grp.mobo,303,162,28,34,.5232,112,136,{metalness:.6,roughness:.35});
const ramC=canvas(64,384),ramT=new THREE.CanvasTexture(ramC),ramMat=new THREE.MeshStandardMaterial({map:ramT,roughness:.35,metalness:.55});
[1,2,3,4].forEach(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.38,.90),ramMat);m.position.copy(V3(477.15,122.5,.45));m.rotation.y=Math.PI/2;grp['ram'+i].add(m)});
const pcbC=canvas(520,620),pcbTex=new THREE.CanvasTexture(pcbC);pcbTex.anisotropy=4;
cpuS.visible=false;psuS.visible=false;gpuS.visible=false;
const nm=x=>Array.isArray(x.nm)?x.nm[1]:x.nm;
function skin(){const p=spec(),c=K.get(p.cpu),m=K.get(p.mb),r=K.get(p.ram),g=p.gpu?K.get(p.gpu):null,ps=K.get(p.psu),sd=K.get(p.ssd);
 /* เมนบอร์ด */
 const [bg,ac]=MBC[m.br]||MBC.ASUS;paint({x:pcbC.getContext('2d'),c:pcbC,t:pcbTex},(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(212,175,90,.28)';x.lineWidth=1.5;for(let i=0;i<70;i++){let a=(i*137)%w,b=(i*89)%h;x.beginPath();x.moveTo(a,b);a+=((i%5)-2)*36;x.lineTo(a,b);b+=((i%7)-3)*30;x.lineTo(a+20,b);x.stroke()}
  x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<w;i+=26)x.fillRect(i,0,1,h);
  x.fillStyle=ac;x.globalAlpha=.85;x.fillRect(0,h-10,w,4);x.fillRect(w-10,0,4,h);x.globalAlpha=1;
  const lab=(t,a,b,s=13)=>txt(x,t,a,b,`bold ${s}px system-ui`,'rgba(255,255,255,.75)');
  lab('DIMM_A1  A2  B1  B2',330,26,12);lab('M2_1  PCIe 4.0',70,358,12);lab('PCIE_X16',20,436,12);lab('CPU_FAN',8,156,10);lab('ATX_PWR',w-150,330,11);lab('EPS_12V',84,54,10);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.strokeRect(118,58,164,164);
  txt(x,m.br.toUpperCase(),60,496,`900 38px ${FT}`,ac);mobS.visible=false;txt(x,nm(m),60,527,'bold 16px system-ui','rgba(255,255,255,.8)','left',220)});
 pcbM.material.map=pcbTex;pcbM.material.color.set(0xffffff);pcbM.material.needsUpdate=true;
 paint(chipD,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#5b616c');gr.addColorStop(1,'#1d2026');x.fillStyle=gr;x.fillRect(0,0,w,h);x.strokeStyle=ac;x.lineWidth=5;x.beginPath();x.moveTo(0,h*.75);x.lineTo(w*.4,h*.75);x.lineTo(w*.55,h*.25);x.lineTo(w,h*.25);x.stroke()});
 paint(vrmD,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=ac;x.fillRect(0,8,w,7);x.save();x.translate(w/2,h*.6);txt(x,m.br.slice(0,4).toUpperCase(),0,0,`900 34px ${FT}`,'#dfe5ee','center',w-8);x.restore()});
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
  paint(gpuD,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e333d');gr.addColorStop(1,'#15181e');x.fillStyle=gr;x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.fillStyle='#07090c';x.beginPath();x.moveTo(w*.36+i*30,h*.24);x.lineTo(w*.36+16+i*30,h*.24);x.lineTo(w*.34+16+i*30,h*.74);x.lineTo(w*.34+i*30,h*.74);x.fill()}
   x.fillStyle=col;[[0,.10],[.12,.04]].forEach(([o,k])=>{x.globalAlpha=.9;x.beginPath();x.moveTo(w*(.02+o),0);x.lineTo(w*(.02+o+k),0);x.lineTo(w*(o+k-.04),h);x.lineTo(w*(o-.06),h);x.fill()});x.globalAlpha=1;
   x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(w*.3+i*40,0);x.lineTo(w*.25+i*40,h);x.stroke()}
   x.fillStyle=col;x.fillRect(0,h-8,w,8);txt(x,fam,w-18,h*.28,`900 32px ${FT}`,col,'right');txt(x,series,w-18,h*.66,'900 52px system-ui','#fff','right',w*.32)})}
 /* PSU */
 const tier=/Gold/.test(nm(ps))?['GOLD','#e8b931']:/Bronze/.test(nm(ps))?['BRONZE','#c27a3a']:['STANDARD','#cfd5dd'];
 paint(psuD,(x,w,h)=>{x.fillStyle='#14161b';rr(x,4,4,w-8,h-8,14);x.fill();x.strokeStyle='#ffffff30';x.lineWidth=3;x.stroke();
  txt(x,ps.br.toUpperCase(),24,44,`900 34px ${FT}`,'#fff','left',w-180);txt(x,ps.w+'W',24,112,'900 72px system-ui','#fff');
  x.fillStyle=tier[1];x.beginPath();x.arc(w-62,130,48,0,7);x.fill();txt(x,'80',w-62,112,'900 30px system-ui','#111','center');txt(x,'PLUS',w-62,138,'bold 16px system-ui','#111','center');txt(x,tier[0],w-62,158,'bold 12px system-ui','#111','center');
  txt(x,'AC 220-240V · 50/60Hz',20,175,'14px system-ui','#9aa3b2')});
 /* SSD */
 paint(ssdD,(x,w,h)=>{x.fillStyle='#0d0f13';x.fillRect(0,0,w,h);x.fillStyle=sd.br=='Samsung'?'#1f6fe0':sd.br=='WD'?'#e0e0e0':'#e1251b';x.fillRect(0,0,24,h);
  txt(x,sd.br.toUpperCase(),40,h/2,`900 40px ${FT}`,'#fff');txt(x,(sd.gb>=1000?sd.gb/1000+'TB':sd.gb+'GB')+' NVMe',w-12,h/2,'bold 30px system-ui','#9fe','right')})}

/* ---------- ของตกแต่งห้องให้มีสีสัน ---------- */
const deco=[];
/* woven rugs: a round one in front of the bench, a long one in the sofa corner */
{const weave=(x,w,h)=>{for(let i=0;i<h;i+=3){x.fillStyle=i%2?'rgba(60,40,20,.07)':'rgba(255,255,255,.07)';x.fillRect(0,i,w,1.5)}for(let i=0;i<w;i+=4){x.fillStyle='rgba(60,40,20,.035)';x.fillRect(i,0,1.5,h)}},lay=(geo,c,x,z)=>{const t=new THREE.CanvasTexture(c);t.anisotropy=8;const o=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,roughness:1}));o.rotation.x=-Math.PI/2;o.position.set(x,-6.97,z);o.receiveShadow=true;sc.add(o)};
 {const c=canvas(1024,1024),x=c.getContext('2d'),C=512,ring=(r,k)=>{x.fillStyle=k;x.beginPath();x.arc(C,C,r,0,7);x.fill()},petals=(n,r,l,w,k)=>{x.fillStyle=k;for(let i=0;i<n;i++){x.save();x.translate(C,C);x.rotate(i/n*Math.PI*2);x.beginPath();x.moveTo(0,-r);x.quadraticCurveTo(w,-r-l*.5,0,-r-l);x.quadraticCurveTo(-w,-r-l*.5,0,-r);x.fill();x.restore()}};
  ring(510,'#3b5563');ring(486,'#efe4cf');ring(470,'#3b5563');ring(462,'#efe4cf');petals(28,366,84,34,'#c9774f');petals(28,392,40,16,'#efe4cf');ring(350,'#3b5563');ring(342,'#e6d7bc');petals(18,214,112,46,'#6f9489');petals(18,240,62,24,'#e6d7bc');ring(200,'#c9774f');ring(192,'#efe4cf');petals(12,62,112,44,'#3b5563');petals(12,88,62,22,'#efe4cf');ring(52,'#c9774f');ring(34,'#efe4cf');weave(x,1024,1024);lay(new THREE.CircleGeometry(7,56),c,0,5.5)}
 {const c=canvas(768,640),x=c.getContext('2d');x.fillStyle='#efe6d4';x.fillRect(0,0,768,640);x.strokeStyle='#46606c';x.lineWidth=7;for(let i=-6;i<14;i++){x.beginPath();x.moveTo(i*96,40);x.lineTo(i*96+560,600);x.moveTo(i*96,600);x.lineTo(i*96+560,40);x.stroke()}x.fillStyle='#c9774f';for(let j=0;j<7;j++)for(let i=0;i<9;i++){x.save();x.translate(i*96+(j%2?48:0),88+j*80);x.rotate(Math.PI/4);x.fillRect(-9,-9,18,18);x.restore()}x.fillStyle='#46606c';x.fillRect(0,0,768,18);x.fillRect(0,622,768,18);x.fillStyle='#efe6d4';x.fillRect(0,18,768,18);x.fillRect(0,604,768,18);weave(x,768,640);lay(new THREE.PlaneGeometry(9.4,11.2),c,-15.4,10)}}
const TOP=-2.78,toys={};
const mesh=(geo,col,par,x,y,z,o={})=>{const m=new THREE.Mesh(geo,col.isMaterial?col:M(col,0,Object.assign({roughness:.5},o)));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
/* โคมไฟ */
{const g=toys.lamp=new THREE.Group();g.position.set(-5.4,TOP,-3.7);g.rotation.y=.45;sc.add(g);
 const lk='#2f6f5e',br='#c79a4b',b=Props.bag(),P=Props.put,rod=(x0,y0,x1,y1,r,k,z=0)=>P(b,new THREE.CylinderGeometry(r,r,Math.hypot(x1-x0,y1-y0),12),k,(x0+x1)/2,(y0+y1)/2,z,0,0,-Math.atan2(x1-x0,y1-y0)),jo=(x,y)=>{P(b,new THREE.CylinderGeometry(.12,.12,.20,18).rotateX(Math.PI/2),br,x,y,0);P(b,new THREE.CylinderGeometry(.05,.05,.26,10).rotateX(Math.PI/2),'#2a2e35',x,y,0)};
 P(b,Props.lathe([[0,.14],[.42,.14],[.52,.10],[.56,.03],[.56,0],[0,0]],30),lk,0,0,0);rod(0,.12,0,.40,.06,br);jo(0,.42);[-.05,.05].forEach(z=>{rod(0,.42,.62,2.42,.032,'#cfd4db',z);rod(.62,2.42,1.92,3.02,.030,'#cfd4db',z)});for(let i=0;i<9;i++)P(b,new THREE.TorusGeometry(.055,.012,5,12),'#8b929d',.10+i*.018,.74+i*.058,0,Math.PI/2,.3,0);jo(.62,2.42);jo(1.92,3.02);g.add(Props.mesh(Props.geo(b),{material:Props.matIn}));
 const head=new THREE.Group();head.position.set(1.98,2.82,0);head.rotation.z=-.5;g.add(head);
 {const q=Props.bag();P(q,Props.lathe([[.0,.44],[.10,.44],[.15,.40],[.17,.24],[.30,.08],[.50,-.24],[.52,-.27],[.49,-.25],[.28,.06],[.14,.20],[0,.22]],30),lk,0,0,0);P(q,new THREE.TorusGeometry(.505,.018,8,36).rotateX(Math.PI/2),br,0,-.26,0);const m=Props.mesh(Props.geo(q),{material:Props.matIn.clone()});m.material.side=THREE.DoubleSide;head.add(m)}
 const bulb=mesh(new THREE.SphereGeometry(.2,14,10),new THREE.MeshBasicMaterial({color:0x555555}),head,0,-.06,0);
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
{const g=toys.duck=new THREE.Group();g.position.set(-5.7,TOP,2.15);g.rotation.y=.75;sc.add(g);const b=Props.bag(),P=Props.put,Sp=new THREE.SphereGeometry(1,20,14),el=(k,x,q,z,a,c,d,rz=0,ry=0)=>P(b,Sp,k,x,q,z,0,ry,rz,a,c,d),yl='#f6c829',yd='#e5b01c',og='#ee8431';
 el(yl,0,.33,0,.54,.33,.42,.06);el(yl,-.42,.50,0,.20,.13,.20,-.75);el(yl,-.55,.63,0,.09,.09,.11,-.9);el(yl,.30,.60,0,.22,.26,.22);el(yl,.34,.90,0,.285,.27,.265);[-1,1].forEach(s=>{el(yd,-.06,.42,s*.385,.28,.16,.055,.16,s*.12);el(yl,-.10,.45,s*.405,.21,.10,.05,.2,s*.12);el('#17131b',.545,.955,s*.135,.034,.045,.026);el('#ffffff',.568,.972,s*.140,.011,.013,.010);el('#f3a13c',.50,.84,s*.20,.04,.026,.03)});el(og,.625,.845,0,.115,.038,.115,.10);el('#d9701f',.605,.812,0,.085,.024,.090,-.08);el(yl,.30,1.17,0,.05,.055,.03,.5);
 g.add(Props.mesh(Props.geo(b),{material:Object.assign(Props.matIn.clone(),{roughness:.34})}))}
/* ถาดแม่เหล็กใส่สกรู: a round steel dish with a rubber foot */
{const g=new THREE.Group();g.position.set(-5.5,TOP,-.7);sc.add(g);const b=Props.bag(),P=Props.put;P(b,Props.lathe([[0,.05],[.42,.05],[.50,.14],[.54,.145],[.55,.12],[.46,.0],[0,0]],32),'#aeb5bf',0,0,0);P(b,new THREE.TorusGeometry(.545,.022,8,36).rotateX(Math.PI/2),'#c8453b',0,.138,0);for(let i=0;i<16;i++){const a=i*2.4,r=.34*Math.sqrt(i/16),x=Math.cos(a)*r,z=Math.sin(a)*r;P(b,new THREE.CylinderGeometry(.04,.04,.022,10),i%4?'#d5dae1':'#c9a54a',x,.075,z,.5*Math.sin(i),0,.5*Math.cos(i));P(b,new THREE.CylinderGeometry(.016,.012,.09,7),i%4?'#b4bac3':'#b8923d',x+.05,.075,z+.02,1.4,0,i)}g.add(Props.mesh(Props.geo(b),{material:Object.assign(Props.matIn.clone(),{metalness:.45,roughness:.38})}))}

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
let hovP='',hovK=null;const hov=()=>{const q=s.pt.cx+','+s.pt.cy+','+cam.position.x.toFixed(2);if(q!=hovP){hovP=q;hovK=partAt(s.pt)}return hovK};   /* looked up only when the pointer or the view moves */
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
 if(s.booted&&!prevBoot){confetti();if(tm.run&&!tm.done){tm.done=true;if(!s.autoBuilt&&!(s.job&&s.job.repair)&&(!best||tm.t<best)){const had=best;best=tm.t;lsSet('pcsim2_best',String(best));if(typeof Online!='undefined')Online.score();if(had)toast('🏆 '+L(['สถิติใหม่! ประกอบเสร็จใน ','New record! Built in '])+fmt(best))}}}prevBoot=s.booted;
 for(const p of sparks){if(p.l<=0)continue;p.l-=dt;p.v.y-=dt*5;p.sp.position.addScaledVector(p.v,dt);p.sp.scale.setScalar(.35*Math.max(0,p.l));if(p.l<=0)p.sp.visible=false}
 for(const c of conf){if(c.l<=0)continue;c.l-=dt;c.v.y-=dt*3.2;c.v.multiplyScalar(1-dt*.6);c.m.position.addScaledVector(c.v,dt);c.m.rotation.x+=c.w.x*dt;c.m.rotation.y+=c.w.y*dt;if(c.l<=0||c.m.position.y<-2.9)c.m.visible=false,c.l=0}
 /* ลม */
 airP.visible=st.air&&s.pw;if(airP.visible){const lanes=[100,220,340],sp=.22+.08*s.fn;
  air.forEach((a,i)=>{a.t+=dt*sp*(.8+(i%5)*.1);if(a.t>1)a.t-=1;const t=a.t,u=1-t,y0=lanes[a.lane]+a.j,mxp=430,myp=y0*.6+60,x=u*u*745+2*u*t*mxp+t*t*170,y=u*u*y0+2*u*t*myp+t*t*(110+a.j*.5),v=V3(x,y,a.z);
   apos[i*3]=v.x;apos[i*3+1]=v.y;apos[i*3+2]=v.z;tc.setHSL(.55-.5*t,1,.55);acol[i*3]=tc.r;acol[i*3+1]=tc.g;acol[i*3+2]=tc.b});
  ag.attributes.position.needsUpdate=true;ag.attributes.color.needsUpdate=true}
 /* เวลา */
 if(s.job&&!s.panelOn&&!tm.run&&!s.booted)tm.run=true;if(tm.run&&!tm.done&&!s.booted)tm.t+=dt;
 const te=$('timer'),show=!!s.job;te.style.display=show?'block':'none';if(show){const jl=s.job.mode=='shop'&&s.job.left!=null&&!s.booted?s.job.left:null;te.classList.toggle('urgent',jl!=null&&jl<60);const h=`${jl!=null?L(['เหลือ ','Left '])+fmt(Math.max(0,jl))+' · ':''}${L(['ใช้ไป','Time'])} ${fmt(tm.t)}${best?` · ${L(['ดีสุด','Best'])} ${fmt(best)}`:''}${boost>0?` · ${L(['กาแฟ','Coffee'])} ${Math.ceil(boost)}s`:''}`;if(te.textContent!=h)te.textContent=h}
 /* ชื่อชิ้นส่วนเมื่อชี้ */
 const tip=$('tip');let name='';
 if(over&&!s.drag&&!(s.hold&&s.hold.id)&&!s.panelOn&&!s.rear&&s.job&&!PC.isOpen&&!Menu.isOpen){const k=hov();
  if(k){const x=K.get(spec()[PARTKEY[k]]);if(x)name=`${P[k].e} ${x.name}${k.startsWith('ram')?' · DDR'+x.type[1]:''}${k.startsWith('ram')||k=='gpu'||k=='cpu'?'':''}`}}
 if(name){if(tip.textContent!=name)tip.textContent=name;tip.style.display='block';tip.style.left=mx+14+'px';tip.style.top=my+14+'px'}else tip.style.display='none'}
function hide(){$('timer').style.display='none';$('tip').style.display='none';airP.visible=false}
return{get boost(){return boost},skin,frame,hide,buttons,toggle,photo,coffee,duck,burst,confetti,st}})();
/* ทาลายชิ้นส่วนใหม่ทุกครั้งที่สเปคเปลี่ยน */
{const base=applyOrder;applyOrder=function(){base();Bench.skin()}}
