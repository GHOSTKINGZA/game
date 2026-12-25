/* bustle.js — ถนนที่มีชีวิต
   ของโชว์หน้าร้านตามประเภทร้าน · รถเข็นขายอาหาร (แม่ค้า + ลูกค้า + ควัน) · โต๊ะพลาสติกริมทาง
   ศาลพระภูมิปากซอย · มอเตอร์ไซค์จอดริมทาง · ธงราวข้ามถนน · มอเตอร์ไซค์วิ่ง (หยุดไฟแดง/หยุดให้คน)
   ของที่อยู่กับที่ทั้งหมดรวมเป็นก้อนเดียวต่อวัสดุ (Shop.bake) จึงแทบไม่เพิ่มภาระการวาด */
const Bustle=(()=>{
if(typeof Shop=='undefined'||typeof THREE=='undefined'||!Shop.bake)return{};
const S=Shop.scene,R=(a,b)=>a+Math.random()*(b-a),PICK=a=>a[(Math.random()*a.length)|0];
const ST=new THREE.Group();S.add(ST);
const MC={};const m=c=>MC[c]||(MC[c]=new THREE.MeshStandardMaterial({color:c,roughness:.75}));
const bx=(x,y,z,w,h,d,c,ry=0,par=ST)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c=='number'?m(c):c);o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;par.add(o);return o};
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
const FT=(typeof World!='undefined'&&World.FT)||'sans-serif';
const label=(txt,bg,fg,sub)=>new THREE.MeshStandardMaterial({map:cv(256,128,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=`bold ${sub?40:46}px ${FT}`;c.fillText(txt,w/2,sub?h*.38:h/2);if(sub){c.font=`bold 24px ${FT}`;c.fillText(sub,w/2,h*.78)}}),roughness:.8});
const pl=(x,y,z,w,h,mat,ry=0)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);o.position.set(x,y,z);o.rotation.y=ry;ST.add(o);return o};
const obst=(x,z,r)=>Shop.addObst(x,z,r);
/* ---------- บัญชีพื้นที่ว่างบนทางเท้า: ของทุกชิ้นต้องเช็กก่อนวาง ไม่ทับกัน ไม่ขวางประตูร้าน ไม่ขวางปากซอย ---------- */
const AL=Shop.alleys||[];
const OCC=(Shop.sob||[]).map(o=>o.slice());
/* ม้านั่ง ถังขยะ ลูกโป่ง ป้ายโปรหน้าร้านเรา (realism.js / shop.js) ยังไม่อยู่ในรายการสิ่งกีดขวาง: ใส่ให้ ผู้เล่นจะได้เดินทะลุไม่ได้ด้วย */
[-9.6,9.6,16.8].forEach(x=>[-.55,0,.55].forEach(d=>{OCC.push([x+d,-8.15,.45]);obst(x+d,-8.15,.3)}));   /* kerb benches: OCC a bit wider so parked bikes keep a step away */
[-11,11].forEach(x=>{OCC.push([x,-8.2,.25]);obst(x,-8.2,.25)});
[[-2.55,-5.95,.25],[2.55,-5.95,.25],[-4.4,-5.6,.4],[-5.6,-5.55,.15],[5.6,-5.55,.15],[-1.8,-5.55,.32],[1.8,-5.55,.32]].forEach(k=>{OCC.push(k);obst(...k)});
[-3.42,3.42].forEach(x=>[-1.4,-.47,.47,1.4].forEach(d=>OCC.push([x+d,-5.32,.3])));   /* flower boxes under our shop windows */
for(let i=0;i<10;i++){const cx=-27+i*6;[-2.3,2.3].forEach(dx=>{OCC.push([cx+dx,-17.7,.3]);obst(cx+dx,-17.7,.25)});if(i%3==1){const tx=({1:-12,4:0,7:6})[i];   /* between shop doors (every 6 m at x=…-15,-9,-3,3…): a table in front of a door blocked walking in */OCC.push([tx,-16.5,1.15]);obst(tx,-16.5,1.05)}}   /* realism.js: flower pots + café tables across the road */
if(typeof Critters!='undefined'&&Critters.all)Critters.all.filter(o=>o.kind=='dog').forEach(o=>OCC.push([o.g.position.x,o.g.position.z,.62]));
const DOORS=[[0,-5],...(Shop.zones||[]).map(z=>[z.x,z.fz])];
const free=(x,z,r)=>Math.abs(x)<47.5&&!OCC.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+r+.08)&&!DOORS.some(([dx,dz])=>Math.abs(x-dx)<.95+r&&Math.abs(z-dz)<1.6)&&!AL.some(a=>x>a.x0-.3-r&&x<a.x1+.3+r&&Math.abs(z-a.zA)<1.4+r);
const claim=(x,z,r)=>{OCC.push([x,z,r]);obst(x,z,r)};
/* nearest free x to the wanted one (steps of 25 cm, within lo..hi of it), or null */
const spot=(x,z,r,lo=-4,hi=4)=>{for(let k=0;k<=32;k++)for(const sg of k?[1,-1]:[1]){const d=k*.25*sg;if(d>=lo&&d<=hi&&free(x+d,z,r))return x+d}return null};
const SEATS=[[-10.6-.72,-16.5,Math.PI/2,'coffee',.70,.865],[1.4+.72,-16.5,-Math.PI/2,'coffee',.70,.865],[7.4-.72,-16.5,Math.PI/2,'coffee',.70,.865]];   /* x, z, facing, what they have, hip height, table height */
const FAR=9999;   /* an item with no free spot is built out of sight and removed again below */

/* ---------- ของโชว์หน้าร้าน ---------- */
const COLS=[0xef4444,0x3b82f6,0xfacc15,0x22c55e,0xf472b6,0xa855f7,0xffffff,0xf97316];
let FRIDGE=null;
function front(z){if(z.type=='ร้านตู้เกม')return;const out=z.face<0?-1:1,fz=z.fz+out*.55,face=out<0?Math.PI:0,T=z.type,r=.75,pick=pref=>{const x=spot(pref,fz,r,z.x-z.w/2+r+.15-pref,z.x+z.w/2-r-.15-pref);if(x==null)return FAR;claim(x,fz,r);return x};
 const L=pick(z.x-(z.w/2-1.05)),Rx=pick(z.x+(z.w/2-1.05));
 const plant=x=>{const o=Folk.solid([[new THREE.CylinderGeometry(.21,.15,.4,16),PICK([0xb5643c,0xd9d3c7,0x4f6d7a])],[new THREE.TorusGeometry(.205,.025,7,18).rotateX(Math.PI/2).translate(0,.2,0),0x8a4b2a],...[[0,.42,0,.24],[.13,.33,.06,.17],[-.13,.34,-.04,.18],[.02,.34,.13,.16],[.0,.58,0,.15]].map(([a,b,c,r])=>[new THREE.IcosahedronGeometry(r,2).scale(1,.9,1).translate(a,b,c),PICK([0x2f8f45,0x3b9a4d,0x2a7d3c])]),...[0,1,2,3].map(i=>[new THREE.SphereGeometry(.035,7,5).translate(Math.cos(i*1.6)*.2,.45+.06*(i%2),Math.sin(i*1.6)*.2),PICK([0xef5f8a,0xffd23f,0xffffff])])]);o.position.set(x,.2,fz);ST.add(o);obst(x,fz,.26)};
 if(/มินิมาร์ท/.test(T)){/* a drinks fridge with its door shut and the shelves full, an ice chest, big water bottles (front = +z, then turned to the street) */
  const G=THREE,b=(x,y,z,w,h,d)=>new G.BoxGeometry(w,h,d).translate(x,y,z),c=(a,e,h,x,y,z,n=9)=>new G.CylinderGeometry(a,e,h,n).translate(x,y,z),B_=[],V=[0xd23c34,0x3f9a4a,0xf0a02c,0x5fb4dc,0xf3efe4,0x7a4fb0];
  B_.push([b(0,.86,-.26,.72,1.72,.05),0xe9edf0],[b(0,1.80,0,.74,.16,.58),0xc62f34],[b(0,.09,0,.72,.18,.55),0x3a4048],[b(0,1.70,.02,.62,.02,.46),0xfdf6dc,1.25]);[-1,1].forEach(q=>B_.push([b(q*.345,.94,0,.035,1.56,.55),0xdfe4e8],[b(q*.30,.94,.275,.05,1.52,.025),0x59636e]));[.20,1.69].forEach(y=>B_.push([b(0,y,.275,.62,.05,.025),0x59636e]));B_.push([b(.245,1.0,.305,.022,.42,.03),0xc7ced6]);
  for(let r=0;r<4;r++){B_.push([b(0,.245+r*.36,.0,.62,.018,.46),0xc3ccd4]);for(let i=0;i<5;i++){const k=V[(i*2+r*3)%6],x=-.23+i*.115;B_.push([c(.042,.044,.17,x,.34+r*.36,.15),k],[c(.017,.036,.07,x,.46+r*.36,.15),k],[c(.018,.018,.02,x,.505+r*.36,.15),0xf4f4f0])}}
  const f=Folk.solid(B_);f.position.set(L,0,fz+out*.02);f.rotation.y=face;ST.add(f);pl(L,1.80,fz+out*(.02+.297),.70,.14,FRIDGE||(FRIDGE=new THREE.MeshStandardMaterial({map:cv(320,64,(c,w,h)=>{c.fillStyle='#c62f34';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`bold 38px ${FT}`;c.fillText('เครื่องดื่มเย็น',w/2,h/2+2)}),roughness:.7})),face);obst(L,fz,.45);
  const I=[[b(0,.33,0,.92,.50,.52),0x2f66b8],[b(0,.05,0,.86,.10,.46),0x24282e],[b(0,.60,0,.95,.05,.55),0xe6ebef],[b(-.2,.635,0,.44,.03,.46),0xf6f8fa],[b(-.2,.665,.2,.16,.02,.03),0x59636e],[b(.36,.17,.262,.12,.05,.01),0x24282e]];
  [[.62,.02],[.62,-.30]].forEach(([x,z],i)=>I.push([c(.125,.125,.30,x,.15,z,16),0x8cc4e4],[c(.05,.125,.10,x,.35,z,16),0x8cc4e4],[c(.045,.045,.05,x,.42,z,12),0x2f66b8],...[.08,.16,.24].map(y=>[new G.TorusGeometry(.126,.007,5,18).rotateX(Math.PI/2).translate(x,y,z),0x74aed0])));
  const e=Folk.solid(I);e.position.set(Rx,0,fz);e.rotation.y=face;ST.add(e);pl(Rx-out*.08*(-1),.33,fz+out*.263,.56,.26,label('น้ำแข็ง','#e9f3fb','#1f4f9a','ถุงละ 10.-'),face);obst(Rx,fz,.5)}
 else if(/กาแฟ|เบเกอรี่/.test(T)){const lean=(y,z,w,h,d,k,e)=>{const o=bx(L,y,fz+out*z,w,h,d,k);o.rotation.set(-.16*e,face,0,'YXZ');return o};lean(.5,-.13,.58,1,.04,0x6b4122,-1);lean(.5,.08,.62,1.04,.05,0x8a5a30,1);   /* an A-board: back leg, front frame, and the picture lying flat on it */
  const pc=pl(L,.5+.0265*Math.sin(.16),fz+out*(.08+.0265*Math.cos(.16)),.53,.93,label(T.includes('กาแฟ')?'☕ MENU':'🥐 FRESH','#1f2937','#fef3c7',T.includes('กาแฟ')?'ลาเต้ 55.-':'ครัวซองต์ 35.-'));pc.rotation.set(-.16,face,0,'YXZ');obst(L,fz,.32);
  bx(Rx,.73,fz,.6,.04,.6,0xf5f0e6);bx(Rx,.36,fz,.06,.72,.06,0x374151);[-1,1].forEach(s=>{bx(Rx+s*.5,.4,fz,.36,.04,.36,0x0f766e);bx(Rx+s*.5,.2,fz,.05,.4,.05,0x374151)});obst(Rx,fz,.7)}
 else if(/ก๋วยเตี๋ยว/.test(T)){[L,Rx].forEach((x,i)=>{bx(x,.7,fz-out*.05,.8,.04,.6,i?0xdc2626:0x2563eb);[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(([a,b])=>bx(x+a,.35,fz-out*.05+b,.03,.7,.03,0x9ca3af));
   [-1,1].forEach(s=>{const c=i?0x2563eb:0xdc2626,o=Folk.solid([[new THREE.CylinderGeometry(.145,.19,.4,14),c],[new THREE.CylinderGeometry(.16,.16,.035,16).translate(0,.21,0),c,1.12],[new THREE.TorusGeometry(.185,.014,6,16).rotateX(Math.PI/2).translate(0,-.19,0),c,.85]]);o.position.set(x+s*.6,.2,fz-out*.05);ST.add(o);if(x!=FAR)SEATS.push([x+s*.6,fz-out*.05,-s*Math.PI/2,'noodle',.545,.72])});obst(x,fz,.75)})}
 else if(/ดอกไม้/.test(T)){[L,Rx].forEach(x=>{[0,1,2].forEach(k=>{bx(x,.18+k*.22,fz+out*(-.2+k*.15)*-1,1.1,.06,.3,0x92400e);for(let i=0;i<5;i++){const fx=x-.44+i*.22,fzz=fz+out*(-.2+k*.15)*-1;const o=Shop.product('flower',(i*3+k*2)%7,.2,.34,.2);o.position.set(fx,.38+k*.22,fzz);ST.add(o)}});obst(x,fz,.65)})}
 else if(/ไอศกรีม/.test(T)){bx(L,.42,fz,1,.84,.6,0xf8fafc);bx(L,.86,fz,1.02,.05,.62,0xbae6fd);pl(L,.45,fz+out*.31,.9,.5,label('ICE CREAM','#ec4899','#fff','ไอติม 25.-'),face);obst(L,fz,.6);
  const um=new THREE.Mesh(new THREE.ConeGeometry(1.1,.5,10),m(0xf472b6));um.position.set(L,2.3,fz);S.add(um);bx(L,1.15,fz,.05,2.3,.05,0xe5e7eb);plant(Rx)}
 else if(/ยา|คลินิก/.test(T)){bx(L,.3,fz,1.1,.06,.4,0x9ca3af);[-1,1].forEach(s=>bx(L+s*.45,.15,fz,.06,.3,.35,0x374151));obst(L,fz,.55);plant(Rx)}
 else if(/ธนาคาร/.test(T)){const ax=z.x+z.w/2-.42,az=z.fz+out*.3;bx(ax,.7,az,.56,1.4,.42,0x1e3a8a);pl(ax,1.08,az+out*.22,.44,.32,label('ATM','#0f172a','#22d3ee','24 ชม.'),face);bx(ax,.8,az+out*.24,.4,.06,.1,0x94a3b8);claim(ax,az,.36);if(L!=FAR)plant(L)}   /* slim ATM flush with the end pillar: must not hide the window, the neon or the name */
 else if(/หนังสือ/.test(T)){bx(L,.6,fz,.9,1.2,.3,0x7c2d12);for(let r=0;r<3;r++)for(let i=0;i<4;i++){const o=Shop.product('book',(i+r*3)%8,.18,.28,.04);o.position.set(L-.33+i*.22,.3+r*.36,fz+out*.175);o.rotation.y=face;ST.add(o)};obst(L,fz,.45);plant(Rx)}
 else if(/เสื้อผ้า/.test(T)){bx(L,1.4,fz,1.1,.04,.04,0x9ca3af);[-1,1].forEach(s=>bx(L+s*.55,.7,fz,.04,1.4,.04,0x9ca3af));{const o=Folk.solid([0,1,2,3,4].flatMap(i=>Folk.garment(PICK(COLS),i%2,-.4+i*.2,1.35,0,Math.PI/2+.25)));o.position.set(L,0,fz);ST.add(o)}obst(L,fz,.6);
  {const o=Folk.dummy(0xf9a8d4,0x334155,1);o.scale.setScalar(.88);o.position.set(Rx,0,fz);o.rotation.y=face;ST.add(o)}obst(Rx,fz,.25)}
 else if(/ไอที|มือถือ|เกม|ถ่าย/.test(T)){const txt=/ไอที/.test(T)?['IT SALE','เมาส์ คีย์บอร์ด -20%']:/มือถือ/.test(T)?['รับซ่อมมือถือ','เปลี่ยนจอ แบต']:/เกม/.test(T)?['GAME ZONE','เติมเกม ทัวร์นาเมนต์']:['ถ่ายเอกสาร','แผ่นละ 0.50.-'];
  bx(L,.95,fz,.05,1.9,.05,0x111827);pl(L,1.15,fz+out*.04,.7,1.3,new THREE.MeshStandardMaterial({map:cv(160,300,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,/เกม/.test(T)?'#7c3aed':'#1d4ed8');g.addColorStop(1,'#0f172a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font=`bold 26px ${FT}`;c.fillText(txt[0],w/2,90);c.font=`bold 15px ${FT}`;c.fillText(txt[1],w/2,130);c.fillStyle='#facc15';c.beginPath();c.arc(w/2,210,40,0,7);c.fill()}),roughness:.8}),face);obst(L,fz,.35);plant(Rx)}
 else if(!/ทอง/.test(T)){plant(L);plant(Rx)}}

/* ---------- ศาลพระภูมิปากซอย ---------- */
[AL[0],AL[4],AL[2]].filter(Boolean).forEach((a,i)=>{const x=a.x1-.46,z=a.zA-a.dir*.45,o=Props.shrineModel(i);o.position.set(x,0,z);o.rotation.y=a.dir>0?Math.PI:0;S.add(o);Shop.DIST.push(o);claim(x,z,.38)});

/* ---------- มอเตอร์ไซค์จอดริมทาง ---------- */
const WHEEL=new THREE.CylinderGeometry(.27,.27,.1,14);WHEEL.rotateX(Math.PI/2);
const bike=(par,col)=>{const g=Folk.scooter(col);par.add(g);return g};   /* model: folk.js; front wheel is at -x (handlebar side) */
const PARKED=[[-34,-8.2],[-26.5,-8.2],[33.6,-8.2],   /* x 25.2 removed: blocked the pavement by the bookshop */
 [-29.5,-14.8],[21,-14.8],[36,-14.8]];
function parkBikes(){PARKED.forEach(([x0,z])=>{const x=spot(x0,z,.55,-3,3);if(x==null)return;claim(x,z,.55);const g=bike(ST,PICK([0xb91c1c,0x1d4ed8,0x111827,0xf5f5f5,0x15803d]));g.position.set(x,0,z);g.rotation.y=R(-.3,.3)+(Math.random()<.5?0:Math.PI);
 /* bake merges top-level meshes only: lift the bike's parts into ST */
 g.updateMatrixWorld(true);g.children.slice().forEach(o=>{o.applyMatrix4(g.matrix);ST.add(o)});ST.remove(g)})}

/* ---------- ธงราวข้ามถนน ---------- */
{const flagM=COLS.slice(0,6).map(c=>new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.8}));
 [[-16.5,-6],[16.5,10],[-28,-22],[28,26]].forEach(([xa,xb])=>{const a=new THREE.Vector3(xa,6.6,-8.4),b=new THREE.Vector3(xb,6.6,-14.65);for(let i=1;i<16;i++){const t=i/16,p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*.7;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.26,.3),flagM[i%6]);f.position.set(p.x,p.y-.16,p.z);f.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)+Math.PI/2;ST.add(f)}})}

/* ---------- รถเข็นขายอาหาร + แม่ค้า + ลูกค้า ---------- */
const people=[];
const CARTS=[[22.6,-7.7,'หมูปิ้ง','10 บาท','#b91c1c',-1],[-9.5,-16.8,'ไก่ทอด','20.-','#ea580c',1],[14,-16.8,'ผลไม้','20.-','#15803d',1]];
const CARTFOOD={'หมูปิ้ง':[20,30,'🍢','Grilled pork'],'ไก่ทอด':[20,30,'🍗','Fried chicken'],'ผลไม้':[20,18,'🍉','Fruit']};
CARTS.forEach(c=>{const x=spot(c[0],c[1],c[5]<0?1.6:1.0,-5,5);if(x==null){c[0]=FAR;return}c[0]=x;claim(x,c[1],1.0);if(c[5]<0)OCC.push([x,c[1],1.6])});   /* keeps shop-front displays, placed later, from closing the pavement beside the cart */
CARTS.filter(c=>c[0]!=FAR).forEach(([x,z,t,p,col,side])=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=side>0?0:Math.PI;S.add(g);
 /* street cart you can read at a glance: brand-coloured body, lit glass case with real-looking food, sign on 4 sides, glowing bulb under the umbrella */
 const C=new THREE.Color(col),body=new THREE.MeshStandardMaterial({color:C,roughness:.5}),steel=m(0xd1d5db),dk=m(0x1f2937);
 bx(0,.55,0,1.3,.7,.6,0xf3f4f6,0,g);bx(0,.62,.302,1.3,.22,.01,body,0,g);bx(0,.62,-.302,1.3,.22,.01,body,0,g);bx(0,.93,0,1.36,.06,.66,steel,0,g);
 [-.45,.45].forEach(o=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.06,16),dk);w.rotation.x=Math.PI/2;w.position.set(o,.18,.33);g.add(w)});
 bx(.72,.9,0,.04,.04,.5,steel,0,g);   /* push handle */
 bx(0,1.15,.05,1.1,.4,.4,new THREE.MeshStandardMaterial({color:0xe0f2fe,transparent:true,opacity:.28,emissive:0xfff3c4,emissiveIntensity:.25}),0,g);
 const glow=(c,e=.35)=>new THREE.MeshStandardMaterial({color:c,roughness:.6,emissive:c,emissiveIntensity:e});
 if(t=='หมูปิ้ง'){for(let i=0;i<7;i++){const st=bx(-.42+i*.14,1.0,.05,.012,.012,.34,0xf5deb3,0,g);[-.08,0,.08].forEach(dz=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),glow(0x8b3a1a,.3));b.scale.set(1,.8,1.2);b.position.set(-.42+i*.14,1.015,.05+dz);g.add(b)})}}
 else if(t=='ไก่ทอด'){for(let i=0;i<6;i++){const x0=-.4+i*.16;const d=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),glow(0xc2741f,.35));d.scale.set(1,.75,1.3);d.position.set(x0,1.02,.05);g.add(d);bx(x0,1.02,-.06,.018,.018,.07,0xfff7e6,0,g)}}
 else{const F=[[0xef4444,0x22c55e],[0xfacc15,0x84cc16],[0xf97316,0xf97316]];for(let i=0;i<6;i++){const [c1,c2]=F[i%3],x0=-.4+i*.16;const w=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.03,12,1,false,0,Math.PI),glow(c1,.3));w.rotation.z=Math.PI/2;w.position.set(x0,1.03,.05);g.add(w);bx(x0,1.0,.05,.13,.012,.012,c2,0,g)}}
 const signTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,256,96);x.fillStyle='#fff';x.fillRect(6,6,244,84);x.fillStyle=col;x.fillRect(10,10,236,76);
  x.font='44px "Sign Mitr",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(CARTFOOD[t][2],38,50);x.fillStyle='#fff';x.font='bold 34px "Sign Mitr",sans-serif';x.fillText(t,140,38);x.font='bold 22px "Sign Mitr",sans-serif';x.fillStyle='#fde047';x.fillText(p,140,72);
  const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;return tx})();
 const sm=new THREE.MeshBasicMaterial({map:signTex});
 [[0,.315,0],[0,-.315,Math.PI],[.665,0,Math.PI/2],[-.665,0,-Math.PI/2]].forEach(([sx,sz,ry],k)=>{const sg=new THREE.Mesh(new THREE.PlaneGeometry(k<2?1.2:.6,k<2?.45:.24),sm);sg.position.set(sx,k<2?1.62:1.62,sz);sg.rotation.y=ry;g.add(sg)});
 bx(0,1.62,0,1.22,.47,.6,body,0,g);   /* sign box (sides carry the small signs) */
 const umC=new THREE.Color(col).lerp(new THREE.Color(0xffffff),.15);
 const um=new THREE.Mesh(new THREE.ConeGeometry(1.25,.55,16),new THREE.MeshStandardMaterial({color:umC,roughness:.7,side:THREE.DoubleSide}));um.position.set(-.2,2.45,-.2);g.add(um);bx(-.2,1.25,-.2,.04,2.4,.04,0xe5e7eb,0,g);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),new THREE.MeshBasicMaterial({color:0xfff1b8}));bulb.position.set(-.2,2.08,.15);g.add(bulb);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,236,170,.9)');gr.addColorStop(1,'rgba(255,236,170,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.set(.9,.9,1);halo.position.copy(bulb.position);g.add(halo);
if(t!='ผลไม้'&&typeof Life!='undefined'&&Life.addSteam)Life.addSteam(x,1.3,z);
 /* แม่ค้าหลังรถเข็น + ลูกค้ายืนรอหน้ารถเข็น */
 [[-.62,0],[.95,Math.PI]].forEach(([dz,ry],k)=>{let lk;do lk=Object.assign(Shop.randomLook(),{cane:0,handbag:0});while(/kid|witch|mystery|angel|demon|soldier/.test(lk.role)||lk.wings);const f=Shop.figure(lk);const v=new THREE.Vector3(0,0,dz).applyAxisAngle(new THREE.Vector3(0,1,0),g.rotation.y);f.g.position.set(x+v.x,0,z+v.z);f.g.rotation.y=g.rotation.y+ry;S.add(f.g);people.push({f,t:R(0,5),speed:1,seed:R(0,9),vendor:!k,do:k?{eat:{kind:{'หมูปิ้ง':'skewer','ไก่ทอด':'drum','ผลไม้':'melon'}[t],plate:[.10,1.0,.50]}}:{cook:{at:[0,1.0,.60],fan:t=='หมูปิ้ง',knife:t=='ผลไม้'}}})})});

(Shop.zones||[]).forEach(front);parkBikes();
/* people sitting outside: noodles at the plastic tables, coffee under the umbrellas */
SEATS.filter((q,i)=>(typeof Settings=='undefined'||Settings.st.q!='low'||i%2==0)).forEach(([x,z,ry,kind,hip,top],i)=>{let lk;do lk=Object.assign(Shop.randomLook(),{cane:0,handbag:0,noPack:1,acc2:0});while(/kid|pet|witch|mystery|angel|demon|soldier/.test(lk.role)||lk.wings);const f=Shop.figure(lk),h=f.g.scale.y||1,L_=i%3==1,s=L_?-1:1;f.g.position.set(x,0,z);f.g.rotation.y=ry;S.add(f.g);
 people.push({f,t:R(0,5),speed:1,seed:R(0,9),act:null,day:kind=='coffee'||i%2,do:{seat:hip,eat:{kind,hand:L_?0:1,plate:[s*.02/h,top/h,.37/h],cup:kind=='coffee'?[-s*.10/h,top/h,.34/h]:[-s*.18/h,top/h,.34/h],other:[-s*(kind=='coffee'?.17:.13)/h,(top+.02)/h,(kind=='coffee'?.26:.31)/h],mug:kind=='coffee',table:1,ware:1}}})});
[ST,S].forEach(par=>par.children.slice().forEach(o=>{if(o.position.x>FAR/2)par.remove(o)}));   /* drop display items that found no free spot */

/* ซื้อของกินจากรถเข็น: เดินเข้าใกล้แล้วกด F หรือแตะปุ่ม */
const cbtn=document.createElement('button');cbtn.className='go';cbtn.style.cssText='display:none';
let nearC=null;const nearCart=()=>{const pv=Shop.pov;if(!pv||!pv.p||pv.dead||s.view!='shop')return null;const q=pv.p.f.g.position;return CARTS.find(c=>Math.hypot(q.x-c[0],q.z-c[1])<1.9)||null};
function buyCart(c){if(!c)return;const [price,food,ic,en]=CARTFOOD[c[2]];if(typeof Surv=='undefined')return;if(s.money<price){toast('💸 '+L(['เงินไม่พอ','Not enough money']));return}
 s.money-=price;Surv.eat(food,c[2]=='ผลไม้'?3:0);if(typeof FX!='undefined'&&FX.kaching)FX.kaching();toast(`${ic} ${L([c[2]+' อร่อย! อาหาร +'+food,en+' — yum! Food +'+food])}`);if(typeof window.save=='function')window.save();if(typeof ui=='function')ui()}
cbtn.onclick=()=>buyCart(nearC);
setInterval(()=>{const st=$('acts');if(st&&!cbtn.parentNode)st.appendChild(cbtn);nearC=nearCart();cbtn.style.display=nearC?'block':'none';if(nearC){const [price,,ic,en]=CARTFOOD[nearC[2]];cbtn.textContent=`${ic} ${L(['ซื้อ'+nearC[2]+' ฿'+price,'Buy '+en+' ฿'+price])} (F)`}},150);
addEventListener('keydown',e=>{if(s.view!='shop'||!nearC||(typeof keyName=='function'?keyName(e):e.key.toLowerCase())!='f')return;if(document.getElementById('cz').className=='on')return;e.preventDefault();e.stopImmediatePropagation();buyCart(nearC)},true);

/* ---------- มอเตอร์ไซค์วิ่ง ---------- */
const riders=[];
function rider(col){const g=new THREE.Group();const b=bike(g,col);
 /* คนขี่: ตัวคนจริงในท่านั่ง หันไปทางแฮนด์ (-x) มือจับแฮนด์ ใส่หมวกกันน็อก */
 const f=Shop.figure(Object.assign(Shop.randomLook(),{noModel:1,acc:0,acc2:0,hat:0}))   /* nothing on the head under the helmet */;f.g.rotation.y=-Math.PI/2;f.g.position.set(.12,-.06,0);g.add(f.g);
 f.legs.forEach(l=>l.rotation.x=-1.45);(f.knees||[]).forEach(k=>k.rotation.x=1.5);
 f.arms.forEach((a,i)=>{a.rotation.x=-1.15;a.rotation.z=(i?1:-1)*.1;const fo=a.userData.fore;if(fo)fo.rotation.x=-.35});
 if(f.body)f.body.rotation.x=.12;const hm=new THREE.Mesh(new THREE.SphereGeometry(.215,20,12,0,Math.PI*2,0,Math.PI*.6),m(PICK([0xffffff,0x111827,0xfacc15,0xef4444,0x2563eb])));hm.position.set(0,.025,-.012);hm.rotation.x=-.22;f.head.add(hm);   /* head is r .19, hair cap r .2: the helmet sits over both */
 const vz=new THREE.Mesh(new THREE.SphereGeometry(.22,14,6,-Math.PI*.32,Math.PI*.64,Math.PI*.36,Math.PI*.12),new THREE.MeshStandardMaterial({color:0x1f2937,side:THREE.DoubleSide}));vz.position.copy(hm.position);f.head.add(vz);
 g.wheels=b.wheels;g.rf=f;[0,1].forEach(i=>Folk.grip(f,i,1));return g}
[[-30,-9.08,1,5.6],[36,-13.92,-1,6]].forEach(([x,z,d,v])=>{const g=rider(PICK([0xb91c1c,0x1d4ed8,0x111827,0xf5f5f5]));g.position.set(x,0,z);g.rotation.y=d>0?Math.PI:0;S.add(g);riders.push({g,d,v,sp:v})});
function rideTick(dt){const sig=Shop.sig,XW=Shop.XW,pv=Shop.pov&&Shop.pov.p&&Shop.pov.p.f.g.position;
 for(const r of riders){if(Shop.tunnelWait(r,riders,r.d,dt))continue;const g=r.g,front=g.position.x+r.d*.8;let want=r.v;
  if(XW&&sig!='car'){const dist=(XW.stop[r.d>0?0:1]-front)*r.d;if(dist>-.2&&dist<10&&!(sig=='yellow'&&dist<1))want=Math.min(want,Math.max(0,(dist-.1)*1.4))}
  if(pv&&Math.abs(pv.z-g.position.z)<.9){const gap=(pv.x-g.position.x)*r.d;if(gap>0&&gap<4)want=Math.min(want,Math.max(0,(gap-1.3)*2))}   /* stop for a person in the lane */
  for(const o of riders){if(o===r||o.d!==r.d)continue;const gap=(o.g.position.x-g.position.x)*r.d;if(gap>0&&gap<6)want=Math.min(want,Math.max(0,(gap-1.9)*1.5))}   /* keep a gap to the bike ahead */
  r.sp+=(want-r.sp)*Math.min(1,dt*(want<r.sp?4:1.5));g.position.x+=r.d*r.sp*dt;if(Math.abs(g.position.x)>75){g.position.x=-r.d*75;r.wait=Shop.restTime()}
  g.wheels.forEach(w=>w.rotation.z+=r.sp*dt/.27);
  /* the rider lives: road bumps, leaning, looking about, bracing when braking, a foot down at the lights */
  const T=r.T=(r.T||Math.random()*9)+dt,f=g.rf,brk=Math.max(0,Math.min(1,(r.sp-want)*.6)),stop=r.stp=(r.stp||0)+((r.sp<.25?1:0)-(r.stp||0))*Math.min(1,dt*4),mv=Math.min(1,r.sp/4);g.position.y=Math.abs(Math.sin(T*9))*.008*mv;g.rotation.x=Math.sin(T*1.3)*.035*mv+stop*.05;
  f.body.rotation.x=.12+.05*mv-brk*.16+Math.sin(T*9)*.008*mv;f.head.rotation.set(-.08+brk*.1,Math.sin(T*.6)*.3+stop*Math.sin(T*1.1)*.4,Math.sin(T*1.3)*-.04);const l=f.legs[1];l.rotation.x=-1.45+stop*.85;l.rotation.z=stop*.34;f.knees[1].rotation.x=1.5-stop*1.15;f.feet[1].rotation.x=-stop*-.3;
  if(g.visible)[0,1].forEach(i=>{const q=i?1:-1,h=f.g.scale.y||1;Acts.reach(f,i,BAR.set(q*.275/h,1.12/h+.062,.50/h-.044),1,.6,-1,-.1);Acts.orient(f,i,BD[i],BZ[i])})}}
const BAR=new THREE.Vector3(),BD=[-1,1].map(q=>Acts.V(q*.05,-.62,.78)),BZ=[-1,1].map(q=>Acts.V(-q,.05,.12));   /* the wrist sits just behind and above the grip (1.12 up, .5 ahead of the rider), whatever the rider's height */

/* ---------- รวมของนิ่งเป็นก้อนเดียว + ลูป ---------- */
Shop.bake(ST);
let prev=performance.now(),cull=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-prev)/1000);prev=now;if(typeof s=='undefined'||s.view!='shop'||document.hidden)return;
 const c=Shop.camera.position;if((cull-=dt)<=0){cull=.4;const low=typeof Settings!='undefined'&&Settings.st.q=='low';people.forEach(p=>p.f.g.visible=!(p.day&&Shop.isNight())&&Math.hypot(c.x-p.f.g.position.x,c.z-p.f.g.position.z)<(p.do.seat?low?13:16:22));riders.forEach((r,i)=>r.g.visible=Math.hypot(c.x-r.g.position.x,c.z-r.g.position.z)<36)}
 people.forEach(p=>{if(!p.f.g.visible)return;p.t+=dt;if(p.do.seat){p.act=null;p.at=9}Shop.anim(p,dt,false,{});if(p.do.seat)Acts.seat(p.f,p.do.seat);if(p.do.eat)Acts.eat(p,dt,p.do.eat);else Acts.cook(p,dt,p.do.cook)});
 rideTick(dt)}
requestAnimationFrame(loop);
return{riders,people,spot,claim,free,label,SEATS,get statics(){return ST.children.length}}})();
