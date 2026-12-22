/* world.js — texture พื้นหลัง, ธีมร้าน, ห้องช่าง และอุปกรณ์บนโต๊ะ
   texture ทั้งหมดวาดด้วยโค้ด จึงไม่ต้องมีไฟล์รูปเพิ่ม */
const World=(()=>{
const FT='"Sign Mitr","Noto Sans Thai",Sarabun,system-ui,sans-serif';
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const noise=(x,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=R()<.5?`rgba(0,0,0,${R()*a})`:`rgba(255,255,255,${R()*a})`;x.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}};
/* ตัววาด texture (512×512 ต่อกันได้) */
const DRAW={
 /* realistic boards: staggered lengths, per-board tone + soft gradient, fine grain, occasional knot, bevelled seams with highlight */
 plank(x,w,h,[c1,c2,c3]){const ph=64,cs=[c1,c2,c3];for(let r=0;r<8;r++){let px=-R()*200;while(px<w){const len=170+R()*190,base=cs[(R()*3)|0],y0=r*ph;
   x.fillStyle=base;x.fillRect(px,y0,len,ph);
   const g=x.createLinearGradient(0,y0,0,y0+ph);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.14)');x.fillStyle=g;x.fillRect(px,y0,len,ph);
   for(let k=0;k<22;k++){const y=y0+3+R()*(ph-6);x.strokeStyle=R()<.5?'rgba(50,25,8,.20)':'rgba(255,225,180,.10)';x.lineWidth=.6+R()*1.1;x.beginPath();x.moveTo(px,y);x.bezierCurveTo(px+len*.3,y+R()*6-3,px+len*.7,y+R()*6-3,px+len,y+R()*4-2);x.stroke()}
   if(R()<.22){const kx=px+30+R()*(len-60),ky=y0+14+R()*(ph-28);for(let q=3;q>0;q--){x.strokeStyle='rgba(40,18,5,'+(.16+q*.07)+')';x.lineWidth=1.4;x.beginPath();x.ellipse(kx,ky,q*5,q*2.6,0,0,7);x.stroke()}}
   x.fillStyle='rgba(20,8,2,.55)';x.fillRect(px,y0,2.5,ph);x.fillStyle='rgba(255,230,190,.16)';x.fillRect(px+2.5,y0,1.5,ph);
   px+=len}
  x.fillStyle='rgba(20,8,2,.55)';x.fillRect(0,r*ph,w,2.5);x.fillStyle='rgba(255,230,190,.14)';x.fillRect(0,r*ph+2.5,w,1.5)}noise(x,w,h,1800,.05)},
 brick(x,w,h,[mortar,c1,c2,c3]){x.fillStyle=mortar;x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let i=-1;i<8;i++){x.fillStyle=[c1,c2,c3][(R()*3)|0];x.fillRect(i*64+(r%2)*32+3,r*32+3,58,26)}noise(x,w,h,2600,.12)},
 plaster(x,w,h,[base,line]){x.fillStyle=base;x.fillRect(0,0,w,h);noise(x,w,h,5000,.06);x.fillStyle=line;for(let i=0;i<w;i+=64)x.fillRect(i,0,3,h)},
 concrete(x,w,h,[base]){x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<60;i++){const a=R()*w,b=R()*h,r=20+R()*70,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,R()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.09)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}noise(x,w,h,6000,.12);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,w,3);x.fillRect(0,0,3,h);x.fillStyle='rgba(0,0,0,.3)';[[28,28],[484,28],[28,484],[484,484]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,7,0,7);x.fill()})},
 tile(x,w,h,[grout,c1,c2]){x.fillStyle=grout;x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?c1:c2;x.fillRect(i*128+2,j*128+2,124,124)}noise(x,w,h,3500,.1)},
 hex(x,w,h,[base,edge,glow]){x.fillStyle=base;x.fillRect(0,0,w,h);const r=512/12,dx=r*1.5,dy=512/6;for(let i=0;i<=8;i++)for(let j=0;j<=6;j++){const cx=i*dx,cy=j*dy+(i%2)*dy/2,lit=((i%8)*3+(j%6)*5)%11==0;x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3,px=cx+Math.cos(a)*(r-3),py=cy+Math.sin(a)*(r-3);k?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();x.strokeStyle=lit?glow:edge;x.lineWidth=lit?4:2;x.shadowBlur=lit?14:0;x.shadowColor=glow;x.stroke();x.shadowBlur=0}},
 carbon(x,w,h,[a,b]){for(let i=0;i<32;i++)for(let j=0;j<32;j++){const g=x.createLinearGradient(i*16,j*16,i*16+((i+j)%2?16:0),j*16+((i+j)%2?0:16));g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,a);x.fillStyle=g;x.fillRect(i*16,j*16,16,16)}},
 /* ---- ชุด "โรงรถช่าง": วาดที่ 1024px ใช้กับธีม garage ---- */
 /* ท็อปไม้ต่อชิ้น (butcher block): ไม้ระแนงยาวต่อกัน สีต่างกันทีละแผ่น ลายเสี้ยนเข้ม รอยต่อหัวไม้สลับ ปุ่มไม้ เคลือบเงา */
 butcher(x,w,h,[c1,c2,c3,dark]){const n=10,sh=h/n,cs=[c1,c2,c3];
  for(let r=0;r<n;r++){let px=-R()*w*.4;const y0=r*sh;while(px<w){const len=w*(.35+R()*.45),base=cs[(R()*3)|0];x.fillStyle=base;x.fillRect(px,y0,len,sh);
    const g=x.createLinearGradient(0,y0,0,y0+sh);g.addColorStop(0,'rgba(255,240,210,.10)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(60,25,5,.10)');x.fillStyle=g;x.fillRect(px,y0,len,sh);
    const lines=26+(R()*14|0);for(let k=0;k<lines;k++){let y=y0+R()*sh;const amp=1+R()*4,freq=.004+R()*.012,ph=R()*6;x.strokeStyle=R()<.65?`rgba(90,40,10,${.12+R()*.28})`:`rgba(255,226,180,${.06+R()*.12})`;x.lineWidth=.6+R()*(R()<.15?3.2:1.4);
     x.beginPath();for(let s=0;s<=len;s+=8){const yy=y+Math.sin((px+s)*freq+ph)*amp+Math.sin((px+s)*freq*3.1)*amp*.3;s?x.lineTo(px+s,Math.min(y0+sh-1,Math.max(y0+1,yy))):x.moveTo(px,yy)}x.stroke()}
    if(R()<.18){const kx=px+len*(.2+R()*.6),ky=y0+sh*(.3+R()*.4);for(let q=5;q>0;q--){x.strokeStyle=`rgba(60,24,6,${.12+q*.06})`;x.lineWidth=1.6;x.beginPath();x.ellipse(kx,ky,q*7,q*2.6,0,0,7);x.stroke()}x.fillStyle=dark;x.beginPath();x.ellipse(kx,ky,6,2.4,0,0,7);x.fill()}
    x.fillStyle='rgba(40,16,4,.55)';x.fillRect(px,y0,2,sh);px+=len}
   x.fillStyle='rgba(40,16,4,.45)';x.fillRect(0,y0,w,1.6);x.fillStyle='rgba(255,236,200,.18)';x.fillRect(0,y0+1.6,w,1.2)}
  for(let i=0;i<14;i++){const a=R()*w,b=R()*h,g=x.createRadialGradient(a,b,0,a,b,40+R()*120);g.addColorStop(0,R()<.6?'rgba(70,30,8,.07)':'rgba(255,240,210,.07)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}   /* wear and handling marks */
  noise(x,w,h,9000,.05)},
 /* ผนังทาสี: ด่างจางๆ จากลูกกลิ้ง เม็ดละเอียด ไม่มีเส้นตาราง */
 paint(x,w,h,[base,shade]){x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<90;i++){const a=R()*w,b=R()*h,r=40+R()*160,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,R()<.5?shade:'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  for(let i=0;i<w;i+=3){x.fillStyle=`rgba(0,0,0,${R()*.015})`;x.fillRect(i,0,2,h)}noise(x,w,h,26000,.045)},
 /* พื้นปูนขัด: ด่างใหญ่ หินเกล็ดเล็ก คราบน้ำมัน รอยตัดแบ่งแผ่น */
 polished(x,w,h,[base]){x.fillStyle=base;x.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){const a=R()*w,b=R()*h,r=60+R()*220,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,R()<.55?'rgba(0,0,0,.06)':'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  for(let i=0;i<5000;i++){x.fillStyle=R()<.5?`rgba(40,40,40,${.1+R()*.25})`:`rgba(250,250,245,${.1+R()*.2})`;x.fillRect(R()*w,R()*h,1+R()*2.2,1+R()*2.2)}
  for(let i=0;i<4;i++){const a=R()*w,b=R()*h;for(let k=0;k<6;k++){const g=x.createRadialGradient(a+R()*60-30,b+R()*40-20,0,a,b,30+R()*70);g.addColorStop(0,'rgba(30,26,20,.10)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}}   /* old oil stains */
  [0,w/2].forEach(p=>{x.fillStyle='rgba(30,30,30,.45)';x.fillRect(p,0,2.5,h);x.fillRect(0,p,w,2.5);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(p+2.5,0,1.5,h);x.fillRect(0,p+2.5,w,1.5)});   /* saw-cut joints */
  noise(x,w,h,12000,.05)},
 terrazzo(x,w,h,[base,...c]){x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<700;i++){x.fillStyle=c[(R()*c.length)|0];const a=R()*w,b=R()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R()*12,b+R()*5);x.lineTo(a+R()*6,b+R()*12);x.fill()}}};
const THEMES={
 garage:{n:['โรงรถช่าง','Garage workshop'],res:1024,wall:['paint',['#d8c7a8','rgba(120,90,50,.06)']],floor:['polished',['#9fa1a0']],top:['butcher',['#d29a5c','#c98c4e','#dca76a','#5a2c0e']]},
 wood:{n:['ร้านไม้อบอุ่น','Warm wood'],wall:['plaster',['#efe6d6','#e4d8c2']],floor:['plank',['#8a5a35','#9a6840','#7d4f2e']],top:['plank',['#c79a66','#d1a874','#bb8f5c']]},
 brick:{n:['อิฐลอฟต์','Brick loft'],wall:['brick',['#cfc6ba','#a4452f','#b55238','#8e3a28']],floor:['tile',['#222428','#3a3d44','#33363c']],top:['plank',['#5b3a22','#69452a','#4f321d']]},
 gamer:{n:['ถ้ำเกมเมอร์ นีออน','Neon gamer den'],wall:['hex',['#10121c','#252a40','#00e5ff']],floor:['carbon',['#0d0e13','#262a35']],top:['carbon',['#15171d','#30343f']]},
 modern:{n:['โมเดิร์น ปูนเปลือย','Modern concrete'],wall:['concrete',['#aeb1b4']],floor:['terrazzo',['#d9d5cd','#8f8a82','#b86f52','#5c6b73','#ffffff']],top:['plank',['#e8e2d8','#f0ebe2','#ded7cb']]}};
/* วัสดุที่เปลี่ยนตามธีม: [ชนิดพื้นผิว, ทำซ้ำ x, ทำซ้ำ y] */
const SURF={benchWall:['wall',7,3],benchFloor:['floor',10,10],benchTop:['top',4,2],shopWall:['wall',3,1.2],shopFloor:['floor',3,2.4],counter:['top',2,1]};
const mats={};for(const k in SURF)mats[k]=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,metalness:0});
mats.shopFloor.roughness=.5;   /* waxed-wood sheen */
const cvs={};let wallImg=null;
function canvasFor(theme,kind){const key=theme+kind;if(!cvs[key]){const [fn,cols]=THEMES[theme][kind],S=THEMES[theme].res||512,c=document.createElement('canvas');c.width=c.height=S;seed=key.length*977+key.charCodeAt(0);DRAW[fn](c.getContext('2d'),S,S,cols);cvs[key]=c}return cvs[key]}
function applyTheme(){try{if(!localStorage.getItem('pcsim_garage')){localStorage.setItem('pcsim_garage','1');if(s.theme=='wood')s.theme='garage'}}catch(e){}   /* old default 'wood' moves to the new garage look once */
 const th=THEMES[s.theme]?s.theme:'wood';for(const k in SURF){const [kind,rx,ry]=SURF[k],m=mats[k],custom=kind=='wall'&&wallImg;const t=new THREE.Texture(custom?wallImg:canvasFor(th,kind));
 if(!custom){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)}else{t.minFilter=THREE.LinearFilter;t.generateMipmaps=false}t.anisotropy=8;t.needsUpdate=true;if(m.map)m.map.dispose();m.map=t;
  m.bumpMap=custom?null:t;m.bumpScale={wall:.012,floor:.02,top:.03}[kind]||.015;if(kind=='top')m.roughness=th=='garage'?.55:.7;if(kind=='floor'&&k=='benchFloor')m.roughness=th=='garage'?.6:.85;m.needsUpdate=true}}
/* รูปผนังของผู้เล่นเอง (dataURL) */
function setWall(url){if(!url){wallImg=null;applyTheme();return}const i=new Image();i.onload=()=>{wallImg=i;applyTheme()};i.src=url}

/* ---------- ห้องช่าง ---------- */
const pn=(x,y,z,w,h,ry,m)=>{const mm=m&&m.isTexture?new THREE.MeshBasicMaterial({map:m}):m;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mm);o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;sc.add(o);return o};
const bx=(x,y,z,w,h,d,c,par=sc)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c=='number'?M(c,0,{roughness:.8}):c);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o};
/* retail-packaging look: dark body, accent swoosh, product illustration, model name, spec strip, barcode */
const MODEL={GPU:['XG-7800','16GB GDDR7'],CPU:['Core Z9 7700','8C / 16T'],RAM:['DDR5 6000','32GB KIT'],SSD:['NV-4000','1TB NVMe'],PSU:['PRO 850W','80+ GOLD'],FAN:['AERO 120','ARGB'],RGB:['LUMA STRIP','5V ARGB']};
const boxTex=(label,col)=>tex(256,256,(c,w,h)=>{const m=MODEL[label]||['',''];
 c.fillStyle='#0d0f14';c.fillRect(0,0,w,h);
 const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,col);bg.addColorStop(.55,'#12141a');bg.addColorStop(1,'#07080b');c.fillStyle=bg;c.fillRect(0,0,w,h);
 c.fillStyle=col;c.globalAlpha=.55;c.beginPath();c.moveTo(0,h*.62);c.lineTo(w,h*.3);c.lineTo(w,h*.42);c.lineTo(0,h*.76);c.fill();c.globalAlpha=1;     /* swoosh */
 c.fillStyle='#fff';c.font='bold 22px "Sign Mitr",system-ui';c.textAlign='left';c.fillText('.COM',14,28);c.font='bold 11px "Sign Mitr",system-ui';c.fillStyle='rgba(255,255,255,.7)';c.fillText('GAMING SERIES',14,42);
 c.textAlign='right';c.fillStyle='#fff';c.font='900 40px "Sign Mitr",system-ui';c.fillText(label,w-14,40);
 /* illustration */
 c.save();c.translate(w/2,h*.5);c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=10;c.shadowOffsetY=4;
 const grad=(x0,y0,x1,y1,a,b)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const fan=(x,y,r)=>{c.fillStyle='#050608';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#2a2e38';for(let i=0;i<7;i++){c.beginPath();c.moveTo(x,y);c.arc(x,y,r*.9,i*.9,i*.9+.55);c.fill()}c.fillStyle='#111';c.beginPath();c.arc(x,y,r*.22,0,7);c.fill()};
 if(label=='GPU'){c.fillStyle=grad(-70,-22,70,28,'#3b4150','#15181f');c.fillRect(-72,-24,144,50);fan(-34,1,21);fan(26,1,21);c.fillStyle=col;c.fillRect(-72,24,144,3);c.fillStyle='#c9a24a';c.fillRect(-50,26,70,5)}
 else if(label=='CPU'){c.fillStyle='#1a1d25';c.fillRect(-42,-42,84,84);c.fillStyle=grad(-30,-30,30,30,'#e1e5ec','#8d939c');c.fillRect(-30,-30,60,60);c.fillStyle='#4a505b';c.font='bold 11px "Sign Mitr",system-ui';c.textAlign='center';c.fillText(m[0].toUpperCase(),0,-4);c.fillText('LGA',0,10);c.fillStyle='#c9a24a';for(let i=-3;i<=3;i++){c.fillRect(-46,i*10-1,4,3);c.fillRect(42,i*10-1,4,3);c.fillRect(i*10-1,-46,3,4);c.fillRect(i*10-1,42,3,4)}}
 else if(label=='RAM'){c.fillStyle=grad(0,-20,0,24,'#444a58','#1a1d25');c.fillRect(-74,-22,148,40);c.fillStyle='#0b0c10';for(let i=0;i<8;i++)c.fillRect(-64+i*17,-14,13,22);c.fillStyle='#c9a24a';for(let i=0;i<30;i++)c.fillRect(-72+i*4.9,18,3,6)}
 else if(label=='SSD'){c.fillStyle='#1d5e3a';c.fillRect(-72,-14,144,30);c.fillStyle='#0b0c10';[-52,-8,28].forEach((x,i)=>c.fillRect(x,-9,i?30:34,20));c.fillStyle='#c9a24a';for(let i=0;i<10;i++)c.fillRect(-72,-12+i*3,4,2)}
 else if(label=='PSU'){c.fillStyle=grad(-60,-40,60,40,'#3a3f4c','#14161c');c.fillRect(-62,-40,124,80);fan(0,0,30);c.strokeStyle='#555';c.lineWidth=1.2;for(let r=8;r<30;r+=7){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.fillStyle=col;c.fillRect(-62,36,124,4)}
 else if(label=='FAN'){fan(0,0,46);c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(0,0,50,0,7);c.stroke()}
 else{c.strokeStyle=col;c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(-70,10);c.bezierCurveTo(-30,-30,30,50,70,0);c.stroke()}
 c.restore();c.shadowColor='transparent';
 /* model name + spec */
 c.textAlign='left';c.fillStyle='#fff';c.font='bold 20px "Sign Mitr",system-ui';c.fillText(m[0],14,h-52);c.fillStyle=col;c.font='bold 13px "Sign Mitr",system-ui';c.fillText(m[1],14,h-36);
 c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,h-26,w,26);
 c.fillStyle='#fff';for(let i=0;i<38;i++){const bw=1+((i*7)%3);c.fillRect(w-96+i*2.3,h-22,bw*.9,18)}      /* barcode */
 c.font='9px "Sign Mitr",system-ui';c.fillStyle='rgba(255,255,255,.75)';c.fillText('RGB • HIGH PERF • 3Y WARRANTY',14,h-9);
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.strokeRect(1.5,1.5,w-3,h-3)});
const PRODUCTS=[['GPU','#a3202a'],['CPU','#1f58b8'],['RAM','#242830'],['SSD','#c98b00'],['PSU','#1f8a4c'],['FAN','#6d3fa0'],['RGB','#0b7d86']];
/* proper retail box: art on the front/back, branded side panels, dark lid; face = which side looks at the shopper ('+x','-x','+z','-z') */
const sideTex=(label,col)=>tex(128,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#0b0c10');g.addColorStop(.5,col);g.addColorStop(1,'#0b0c10');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,h*.68,w,h*.32);c.save();c.translate(w/2+12,h*.42);c.rotate(-Math.PI/2);c.fillStyle='#fff';c.font='900 46px "Sign Mitr",system-ui';c.textAlign='center';c.fillText(label,0,0);c.restore();
 c.fillStyle='#fff';c.font='bold 18px "Sign Mitr",system-ui';c.textAlign='center';c.fillText('.COM',w/2,h*.78);c.fillStyle='rgba(255,255,255,.6)';c.font='9px "Sign Mitr",system-ui';['• RGB SYNC','• 3Y WARRANTY','• PREMIUM'].forEach((s,i)=>c.fillText(s,w/2,h*.85+i*12));
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.strokeRect(1.5,1.5,w-3,h-3)});
const lidTex=col=>tex(128,128,(c,w,h)=>{c.fillStyle='#14161c';c.fillRect(0,0,w,h);c.fillStyle=col;c.fillRect(0,h*.42,w,h*.16);c.fillStyle='#fff';c.font='bold 20px "Sign Mitr",system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('.COM',w/2,h/2+1);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=3;c.strokeRect(1.5,1.5,w-3,h-3)});
const boxSets={};const productMats=(i,face='+z')=>{const k=i%PRODUCTS.length,key=k+face;if(boxSets[key])return boxSets[key];const [lb,col]=PRODUCTS[k],sh=(m)=>new THREE.MeshStandardMaterial({map:m,roughness:.38,metalness:.08});
 const art=productMat(k),side=sh(sideTex(lb,col)),lid=sh(lidTex(col)),F={'+x':0,'-x':1,'+z':4,'-z':5}[face],B=F^1,arr=[side,side,lid,lid,side,side];arr[F]=art;arr[B]=art;return boxSets[key]=arr};
let boxMats;const productMat=i=>{boxMats=boxMats||PRODUCTS.map(p=>new THREE.MeshStandardMaterial({map:boxTex(p[0],p[1]),roughness:.42,metalness:.08}));return boxMats[i%boxMats.length]};
{const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),mats.benchFloor);fl.rotation.x=-Math.PI/2;fl.position.y=-7;fl.receiveShadow=true;sc.add(fl);
 pn(0,1,-12,44,18,0,mats.benchWall);pn(0,1,20,44,18,Math.PI,mats.benchWall);pn(-22,1,0,40,18,Math.PI/2,mats.benchWall);pn(22,1,0,40,18,-Math.PI/2,mats.benchWall);
 const ce=pn(0,9.5,0,44,40,0,M(0xe9ecf2,0,{roughness:1,metalness:0}));ce.rotation.x=Math.PI/2;
 bx(0,-2.93,-1,19,.3,9,mats.benchTop);bx(0,-4.9,-1,18.4,3.7,8.6,0x2a2e38);[-8,-3,3,8].forEach(x=>bx(x,9.4,-2,5,.1,.5,new THREE.MeshBasicMaterial({color:0xffffff})));
 const mat=bx(0,-2.775,.4,8.2,.012,4.6,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,map:tex(512,288,(c,w,h)=>{c.fillStyle='#1d4f7c';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.13)';for(let i=0;i<w;i+=32){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}for(let i=0;i<h;i+=32){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()}c.fillStyle='rgba(255,255,255,.5)';c.font='bold 18px "Sign Mitr",system-ui';c.fillText('ESD SAFE · แผ่นกันไฟฟ้าสถิต',14,h-12)})}));mat.castShadow=false;
 /* ชั้นวางสินค้า: 1 ชั้น = 1 หมวด เรียงขนาดเท่ากัน + ป้ายหมวดที่ขอบชั้น */
 const CATS=[[0,'การ์ดจอ · GPU',[.95,.62,.95]],[1,'ซีพียู · CPU',[.62,.62,.62]],[2,'แรม · RAM',[.42,.78,.24]],[3,'SSD',[.62,.36,.62]],[4,'พาวเวอร์ซัพพลาย · PSU',[.92,.78,.92]],[5,'พัดลม · FAN',[.82,.82,.36]]];
 [-1,1].forEach((sg,u)=>[0,1,2].forEach(r=>{const y=-.2+r*2.3,[pi,name,[bw,bh,bd]]=CATS[u*3+r];bx(sg*7,y,-11.2,9,.12,1.4,0xcccccc);
  const gap=.1,n=Math.floor(8.6/(bw+gap)),x0=sg*7-((n-1)*(bw+gap))/2;for(let i=0;i<n;i++)bx(x0+i*(bw+gap),y+.06+bh/2,-11.25,bw,bh,bd,productMat(pi));
  pn(sg*7,y-.03,-10.48,3.2,.36,0,tex(512,58,(c,w2,h2)=>{c.fillStyle=PRODUCTS[pi][1];c.fillRect(0,0,w2,h2);c.fillStyle='#fff';c.font='bold 36px '+FT;c.textAlign='center';c.textBaseline='middle';c.fillText(name,w2/2,h2/2+2)}))}));
 [-9.5,-6.5,6.5,9.5].forEach((x,i)=>{bx(x,6.3,-11.4,1.9,1.2,.12,0x111111);pn(x,6.3,-11.33,1.7,1,0,tex(256,160,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,['#1e3c72','#6a11cb','#0f9b8e','#c31432'][i]);g.addColorStop(1,'#111');c.fillStyle=g;c.fillRect(0,0,w,h)}));bx(x,5.65,-11.4,.3,.2,.3,0x222222)});
 pn(-21.9,2,-4,4,5.5,Math.PI/2,tex(256,352,(c,w)=>{c.fillStyle='#0b2a5b';c.fillRect(0,0,w,352);c.fillStyle='#fff';c.textAlign='center';c.font='bold 48px '+FT;c.fillText('PC BUILD',w/2,90);c.font='bold 32px '+FT;c.fillText('จัดสเปคตามงบ',w/2,150);c.fillText('Intel · Ryzen',w/2,210);c.fillText('GeForce · Radeon',w/2,260,226)}));
 pn(21.9,2,-4,4,5.5,-Math.PI/2,tex(256,352,(c,w)=>{c.fillStyle='#14532d';c.fillRect(0,0,w,352);c.fillStyle='#fff';c.textAlign='center';c.font='bold 40px '+FT;c.fillText('ซ่อม • อัปเกรด',w/2,120);c.fillText('เช็กอาการเสีย',w/2,190)}));
 }
const roomLight=new THREE.PointLight(0xfff0d8,.25,40);roomLight.position.set(0,7,5);sc.add(roomLight);

/* ---------- อุปกรณ์บนโต๊ะ + จอมอนิเตอร์ ---------- */
const TOP=-2.77,scrCv=document.createElement('canvas');scrCv.width=512;scrCv.height=288;const scrTex=new THREE.CanvasTexture(scrCv);scrTex.minFilter=THREE.LinearFilter;scrTex.generateMipmaps=false;
const monG=G();monG.position.set(6.55,TOP,-3.1);monG.rotation.y=-.42;let monKey='',screenMesh;
/* ขนาดจอเทียบกับเคส mid-tower (สูง ~45 ซม.) ให้สมส่วนของจริง */
const SIZE={test:[5.0,2.85],m24:[5.3,3.0],m27:[6.0,3.4],m34:[7.2,3.05],moled:[6.0,3.4]};
function buildMonitor(key){while(monG.children.length){const o=monG.children[0];monG.remove(o);o.geometry&&o.geometry.dispose()}const [w,h]=SIZE[key],thin=key=='moled'?.09:.2,cy=1.05+h/2;
 bx(0,.05,0,2,.1,1.2,0x1b1d22,monG);bx(0,.75,-.28,.3,1.45,.18,0x2b2e36,monG);bx(0,cy,-.05,w+.18,h+.18,thin,0x0c0d10,monG);bx(0,cy,-.05-thin/2-.15,w*.45,h*.45,.3,0x1b1d22,monG);
 screenMesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:scrTex}));screenMesh.position.set(0,cy,-.05+thin/2+.006);monG.add(screenMesh)}
const desk={};
{const k=desk.kb=G();k.position.set(4.9,TOP,2.1);k.rotation.y=-.18;const m=led('kb',100,[k,new THREE.Vector3(0,.08,0),3,1.2]);bx(0,.03,0,2.34,.05,.9,m,k);
 const top=new THREE.MeshStandardMaterial({roughness:.7,map:tex(512,192,(c,w,h)=>{c.fillStyle='#17191f';c.fillRect(0,0,w,h);c.fillStyle='#33373f';for(let r=0;r<5;r++)for(let i=0;i<14;i++){if(r==4&&i>3&&i<9){if(i==4)c.fillRect(i*36+8,r*36+8,176,30);continue}c.fillRect(i*36+8,r*36+8,31,30)}})}),side=M(0x17191f);
 bx(0,.11,0,2.24,.1,.8,[side,side,top,side,side,side],k);
 const ms=desk.mouse=G();ms.position.set(6.85,TOP,2.15);const mm=led('mouse',200,[ms,new THREE.Vector3(0,.1,0),1,1]);const body=new THREE.Mesh(new THREE.SphereGeometry(.28,18,12),M(0x1c1e24));body.scale.set(1,.55,1.55);body.position.y=.13;ms.add(body);bx(0,.28,-.16,.06,.05,.2,mm,ms);const ring=new THREE.Mesh(new THREE.TorusGeometry(.29,.02,6,24).rotateX(Math.PI/2),mm);ring.scale.z=1.5;ring.position.y=.04;ms.add(ring);
 const sp=desk.spk=G();[3.85,7.95].forEach(x=>{const g=new THREE.Group();g.position.set(x,TOP,.5);g.rotation.y=-.25;sp.add(g);bx(0,.55,0,.62,1.1,.55,0x23252c,g);[[.35,.2],[.82,.1]].forEach(([y,r])=>{const c=new THREE.Mesh(new THREE.CircleGeometry(r,20),M(0x08090b));c.position.set(0,y,.281);g.add(c);const t=new THREE.Mesh(new THREE.TorusGeometry(r,.015,6,20),M(0x888e99));t.position.copy(c.position);g.add(t)})});
 const h=desk.hs=G();h.position.set(-5.2,TOP,.8);h.rotation.y=.4;bx(0,.04,0,.8,.08,.6,0x22242a,h);bx(0,.7,0,.1,1.35,.1,0x666b75,h);const band=new THREE.Mesh(new THREE.TorusGeometry(.52,.07,8,24,Math.PI),M(0x15161a));band.position.y=.88;h.add(band);[-.52,.52].forEach(x=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.22,20).rotateZ(Math.PI/2),M(0x15161a));c.position.set(x,.75,0);h.add(c);const r=new THREE.Mesh(new THREE.TorusGeometry(.18,.025,6,20).rotateY(Math.PI/2),M(0xd33a3a));r.position.set(x*1.23,.75,0);h.add(r)})}
let scrT=0;
function applyDesk(){monKey=''}
function update(dt,T){for(const k in desk)desk[k].visible=!!s.desk[k];const key=s.desk.mon&&spec().mon?spec().mon:'test';if(key!=monKey){monKey=key;buildMonitor(key);scrT=0}
 if((scrT-=dt)<=0){scrT=.15;PC.drawMini(scrCv.getContext('2d'),512,288,T);scrTex.needsUpdate=true}
 roomLight.intensity=s.dim?.04:.25}
const hitMonitor=e=>!!screenMesh&&ray(e,cam).intersectObject(screenMesh).length>0;
/* shared door face (workshop + shop doors): wood grain, arched lit window, brass name plaque, raised panel, kick plate. ratio = height / width */
function doorMat(label,ratio){const w=384,h=Math.round(w*ratio),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const grad=(y0,y1,a,b)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 x.fillStyle=grad(0,h,'#9a5b32','#6e3b20');x.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){const gx=(i*61)%w;x.strokeStyle=i%3?'rgba(60,28,10,.22)':'rgba(255,205,150,.12)';x.lineWidth=1+i%3;x.beginPath();x.moveTo(gx,0);x.bezierCurveTo(gx+9*Math.sin(i),h*.35,gx-9*Math.cos(i),h*.65,gx+5*Math.sin(i*2),h);x.stroke()}
 /* bevel: light on the top/left edge, shade on the bottom/right */
 const bevel=(px,py,pw,ph)=>{x.lineWidth=9;x.strokeStyle='rgba(40,18,6,.75)';x.strokeRect(px,py,pw,ph);x.lineWidth=4;x.strokeStyle='rgba(255,214,165,.45)';x.beginPath();x.moveTo(px+7,py+ph-7);x.lineTo(px+7,py+7);x.lineTo(px+pw-7,py+7);x.stroke()};
 const arch=(m,top,bot)=>{const r=w/2-m;x.beginPath();x.moveTo(m,bot);x.lineTo(m,top+r);x.arc(w/2,top+r,r,Math.PI,0);x.lineTo(w-m,bot);x.closePath()};
 const top=h*.05,bot=h*.38;arch(62,top,bot);x.fillStyle=grad(top,bot,'#fff3c4','#f0a94a');x.fill();x.lineWidth=16;x.strokeStyle='#3f2112';x.stroke();
 x.save();arch(70,top+8,bot-8);x.clip();x.strokeStyle='#3f2112';x.lineWidth=7;x.beginPath();x.moveTo(w/2,top);x.lineTo(w/2,bot);x.moveTo(0,(top+bot)/2+20);x.lineTo(w,(top+bot)/2+20);x.stroke();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(70,bot);x.lineTo(170,top);x.lineTo(215,top);x.lineTo(115,bot);x.fill();x.restore();
 const py=h*.425,ph=h*.095;x.fillStyle=grad(py,py+ph,'#f7dc8c','#b8862e');x.fillRect(34,py,w-68,ph);x.strokeStyle='#5c3d0e';x.lineWidth=4;x.strokeRect(34,py,w-68,ph);x.strokeRect(44,py+10,w-88,ph-20);
 x.fillStyle='#2b1a08';x.textAlign='center';x.textBaseline='middle';x.font=`bold 40px ${FT}`;x.fillText(label,w/2,py+ph/2+2,w-110);
 bevel(46,h*.57,w-92,h*.29);bevel(76,h*.6,w-152,h*.23);
 x.fillStyle=grad(h*.89,h*.97,'#d9b35a','#8a6420');x.fillRect(30,h*.895,w-60,h*.07);x.fillStyle='#4a3208';for(const sx of [48,w-48])for(const sy of [h*.915,h*.945]){x.beginPath();x.arc(sx,sy,5,0,7);x.fill()}
 const map=new THREE.CanvasTexture(c);map.anisotropy=4;return new THREE.MeshStandardMaterial({map,roughness:.55,metalness:.05})}
return{doorMat,THEMES,mats,applyTheme,setWall,applyDesk,update,hitMonitor,productMat,productMats,MODEL,canvasFor,FT}})();
