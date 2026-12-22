/* realism.js — procedural textures for the parts inside the case (steel, brushed aluminium, PCB, shrouds).
   Runs once after game.js built the meshes; finds them by their base colour and swaps in a canvas texture. */
(()=>{
const T=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
const rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(7);
const noise=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const v=rnd()>.5?255:0;x.fillStyle=`rgba(${v},${v},${v},${a*rnd()})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*1.5,1+rnd()*1.5)}};
const brushed=(x,w,h,a)=>{for(let y=0;y<h;y++){const v=rnd()>.5?255:0;x.fillStyle=`rgba(${v},${v},${v},${a*rnd()})`;x.fillRect(0,y,w,1)}};
const bevel=(x,w,h,k=6)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.08,'rgba(255,255,255,0)');g.addColorStop(.92,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=k;x.strokeRect(k/2,k/2,w-k,h-k)};
const TX={
 /* case back panel: powder-coated steel, cable-routing cut-outs, standoff holes */
 caseSteel:T(1024,1024,(x,w,h)=>{x.fillStyle='#1a1d24';x.fillRect(0,0,w,h);noise(x,w,h,26000,.07);
  x.fillStyle='#0b0c10';[[640,120,40,150],[640,420,40,150],[640,700,40,150],[150,860,260,40]].forEach(([a,b,c,d])=>{x.beginPath();x.roundRect?x.roundRect(a,b,c,d,18):x.rect(a,b,c,d);x.fill()});
  x.fillStyle='#2a2e37';for(let i=0;i<9;i++)for(let j=0;j<3;j++){x.beginPath();x.arc(260+j*120,140+i*80,6,0,7);x.fill()}
  x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=2;x.strokeRect(20,20,w-40,h-40)}),
 caseFrame:T(256,256,(x,w,h)=>{x.fillStyle='#101217';x.fillRect(0,0,w,h);brushed(x,w,h,.06);bevel(x,w,h,4)}),
 /* PSU: matte black housing, honeycomb vents on the side */
 psu:T(512,256,(x,w,h)=>{x.fillStyle='#1c1f26';x.fillRect(0,0,w,h);noise(x,w,h,9000,.08);
  x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=2;for(let r=0;r<9;r++)for(let c=0;c<26;c++){const cx=300+c*9+(r%2)*4.5,cy=30+r*8;if(cx<w-12){x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;x.lineTo(cx+3.4*Math.cos(a),cy+3.4*Math.sin(a))}x.closePath();x.stroke()}}
  bevel(x,w,h)}),
 /* GPU shroud: gunmetal with machined accent lines */
 gpu:T(1024,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a3e47');g.addColorStop(1,'#1d1f25');x.fillStyle=g;x.fillRect(0,0,w,h);brushed(x,w,h,.05);
  x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=3;[[60,30,200,226],[w-200,30,w-60,226]].forEach(([a,b,c,d])=>{x.beginPath();x.moveTo(a,d);x.lineTo(c,b);x.stroke()});
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,h-26,w,26);bevel(x,w,h,5)}),
 /* RAM: dark aluminium heat-spreader with fins and a label strip */
 ram:T(128,512,(x,w,h)=>{x.fillStyle='#2b2f3c';x.fillRect(0,0,w,h);for(let i=0;i<w;i++){x.fillStyle=`rgba(255,255,255,${.04*rnd()})`;x.fillRect(i,0,1,h)}
  x.fillStyle='rgba(0,0,0,.45)';for(let y=20;y<120;y+=12)x.fillRect(0,y,w,5);
  x.fillStyle='#c9ccd4';x.fillRect(14,220,w-28,140);x.fillStyle='#22252c';x.font='bold 18px "Sign Mitr",sans-serif';x.save();x.translate(w/2,290);x.rotate(-Math.PI/2);x.textAlign='center';x.fillText('DDR  16GB',0,6);x.restore();bevel(x,w,h,4)}),
 /* NVMe: black PCB, NAND chips, white sticker */
 nvme:T(512,96,(x,w,h)=>{x.fillStyle='#0f1a14';x.fillRect(0,0,w,h);noise(x,w,h,3000,.12);x.fillStyle='#1b1d22';[[60,18,90,60],[170,18,90,60],[290,22,60,52]].forEach(r=>x.fillRect(...r));
  x.fillStyle='#e8e8e8';x.fillRect(180,14,240,68);x.fillStyle='#222';x.font='bold 22px "Sign Mitr",sans-serif';x.fillText('NVMe  M.2  2280',196,56);x.fillStyle='#c9a227';for(let i=0;i<14;i++)x.fillRect(w-46+(i%2)*14,6+Math.floor(i/2)*12,8,8)}),
 /* CPU IHS and heatsink fins: brushed nickel / aluminium */
 ihs:T(256,256,(x,w,h)=>{x.fillStyle='#b9bec8';x.fillRect(0,0,w,h);brushed(x,w,h,.12);x.fillStyle='rgba(0,0,0,.35)';x.font='bold 22px "Sign Mitr",sans-serif';x.textAlign='center';x.fillText('CORE',w/2,h/2);x.fillText('X64',w/2,h/2+28);bevel(x,w,h,8)}),
 fins:T(512,64,(x,w,h)=>{x.fillStyle='#9aa0aa';x.fillRect(0,0,w,h);brushed(x,w,h,.18);bevel(x,w,h,3)}),
 fanFrame:T(256,256,(x,w,h)=>{x.fillStyle='#1e2128';x.fillRect(0,0,w,h);noise(x,w,h,4000,.08);x.fillStyle='#0d0e12';[[18,18],[w-18,18],[18,h-18],[w-18,h-18]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,9,0,7);x.fill()});bevel(x,w,h,5)})};
/* base colour → texture + surface */
/* studio reflection map (softboxes + gradient) so metal/glass/PCB get real highlights; applied only to case parts */
let ENV=null;
try{const es=new THREE.Scene();
 es.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:T(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dfe6ff');g.addColorStop(.5,'#3a4056');g.addColorStop(1,'#14161d');x.fillStyle=g;x.fillRect(0,0,w,h)})})));
 [[0,30,10,40,8,0xffffff],[-35,8,10,6,24,0xffe2c0],[35,8,0,6,24,0x9fe8ff],[0,-20,20,30,4,0xff7ad9]].forEach(([x,y,z,w,h,c])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)});
 const pm=new THREE.PMREMGenerator(ren);ENV=pm.fromScene(es,.02).texture;pm.dispose()}catch(e){}
/* [texture, roughness, metalness, envIntensity] */
const MAP={0x171b24:['caseSteel',.7,.35,.5],0x0f1217:['caseFrame',.4,.6,.8],0x2c3240:['psu',.6,.3,.5],0x262932:['gpu',.35,.6,1],0x2d3350:['ram',.35,.6,1],0x3b3f6a:['nvme',.5,.2,.6],0xaab1bf:['ihs',.25,.85,1.2],0x8d939c:['fins',.3,.85,1.1],0x20242d:['fanFrame',.55,.3,.5]};
const done=new Set();
function extras(){if(typeof grp=='undefined'||grp.mobo.userData.rl)return;grp.mobo.userData.rl=1;const g=grp.mobo,fin=(x,y,w,h,z)=>{const b=B(g,x,y,w,h,.2,z,0x6b727d,{metalness:.8,roughness:.3});for(let i=0;i<5;i++)B(g,x+3,y+3+i*(h-6)/5,w-6,2,.06,z+.1,0x2a2e36);return b};
 fin(388,52,78,32,.27);fin(300,120,22,60,.27);   /* VRM heatsinks */
 B(g,456,214,56,52,.22,.29,0x2a2d36,{metalness:.7,roughness:.35});B(g,462,220,44,3,.05,.4,0xc9ced8);B(g,462,229,44,3,.05,.4,0xc9ced8);   /* chipset sink */
 B(g,300,50,5,310,.1,.18,0x14573b);                /* PCB edge trim */
 const cyl=(par,x,y,z,r,h,c,o)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14).rotateX(Math.PI/2),M(c,0,o));m.position.copy(V3(x,y,z));m.castShadow=true;par.add(m);return m};
 for(let i=0;i<8;i++){cyl(g,334+i*12,176,.24,.045,.1,0x1a1d22,{metalness:.5});cyl(g,334+i*12,176,.295,.04,.01,0xc9ced8,{metalness:.8})}   /* VRM capacitors */
 for(let i=0;i<5;i++)cyl(g,326+i*13,196,.22,.035,.07,0x2a2e36,{metalness:.5});
 [462,488,514,540].forEach(x=>{B(g,x-1,168,20,5,.04,.2,0xe8e8e8);B(g,x-1,74,20,3,.04,.2,0xe8e8e8)});   /* DIMM latches */
 [0,1,2].forEach(i=>{B(g,500+i*18,322,14,9,.07,.2,0x111418);B(g,502+i*18,324,10,2,.02,.28,0xc9ae3b)});  /* SATA ports */
 B(g,548,194,8,48,.02,.3,0xc9ae3b,{metalness:.9,roughness:.3});                     /* ATX24 gold pins */
 B(g,336,277,214,3,.03,.22,0xb9bec8,{metalness:.9,roughness:.3});                  /* PCIe slot steel guard */
 cyl(g,340,330,.24,.09,.03,0xd7dbe2,{metalness:.9,roughness:.3});                  /* CR2032 */
 if(grp.gpu){const q=grp.gpu;B(q,300,251,236,3,.06,.5,0xb87333,{metalness:.9,roughness:.3});B(q,300,257,236,3,.06,.5,0xb87333,{metalness:.9,roughness:.3});B(q,500,254,34,10,.1,.36,0x111418);B(q,288,305,262,3,.05,.58,0x15171c)}   /* heat-pipes, 8-pin, backplate lip */
 if(grp.psu){const q=grp.psu;[22,30,38].forEach(r=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r/100,.008,6,32),M(0x0a0b0e,0,{metalness:.8}));t.position.copy(V3(220,495,.65));q.add(t)})}   /* PSU fan grille */
}
/* case: brushed steel rim with bright chamfer lines, rear PCI slot covers, brand badge, rubber feet, glass glare */
function caseDetail(){if(typeof st0=='undefined'||st0.userData.rlc)return;st0.userData.rlc=1;
 /* replace the three round grey "holes" with proper rounded-rectangle cable cut-outs framed in rubber */
 st0.children.filter(o=>o.geometry&&((o.geometry.type=='TorusGeometry'&&o.geometry.parameters.radius==.13)||(o.geometry.type=='CircleGeometry'&&o.geometry.parameters.radius==.12))).forEach(o=>st0.remove(o));
 {const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
  const rim=M(0x0d0e12,0,{roughness:.85,metalness:0}),hole=new THREE.MeshBasicMaterial({color:0x020304});
  [[598,218,.42,.66],[332,31,.42,.32],[598,270,.42,.5]].forEach(([x,y,w,h])=>{const p=V3(x,y,.06);
   const inner=new THREE.Mesh(new THREE.ShapeGeometry(rr(w,h,.1)),hole);inner.position.copy(p);inner.position.z+=.002;st0.add(inner);
   const o=rr(w+.1,h+.1,.14);o.holes.push(rr(w,h,.1));const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(o,{depth:.04,bevelEnabled:false}),rim);fr.position.copy(p);st0.add(fr)})}
 const hi={metalness:.9,roughness:.25};
 [[120,20,660,2],[120,570,660,2]].forEach(([x,y,w,h])=>B(st0,x,y,w,h,1.95,.96,0xcfd5df,hi));[[118,20,2,552],[780,20,2,552]].forEach(([x,y,w,h])=>B(st0,x,y,w,h,1.95,.96,0xcfd5df,hi));   /* chamfer highlights on the inner rim */
 for(let i=0;i<7;i++){B(st0,121,246+i*26,13,23,.05,.14,0x9aa1ad,hi);for(let k=0;k<4;k++)B(st0,124,250+i*26+k*5,7,2,.06,.15,0x15171c)}      /* rear slot covers with vents */
 {const l=new THREE.PointLight(0xdfe9ff,1.6,10,2);l.position.set(0,.3,4);sc.add(l);const l2=new THREE.PointLight(0xffe2b8,.9,8,2);l2.position.set(-3.5,2.5,3);sc.add(l2);FX.push(l,l2)}   /* soft studio light into the open case so the steel tray reads */
 const bd=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.3),new THREE.MeshStandardMaterial({map:T(256,66,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#2b303b');g.addColorStop(.5,'#444b59');g.addColorStop(1,'#2b303b');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#d9b24c';c.lineWidth=3;c.strokeRect(3,3,w-6,h-6);c.fillStyle='#f3e3b3';c.font='bold 30px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PC BUILD LAB',w/2,h/2+2)}),metalness:.6,roughness:.35}));bd.position.copy(V3(690,548,.14));st0.add(bd);   /* brand badge */
 [[130,585],[770,585]].forEach(([x,y])=>{const f=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.1,12),M(0x0a0a0c,0,{roughness:.9,metalness:0}));f.position.copy(V3(x,y,.6));f.rotation.x=Math.PI/2;st0.add(f)});   /* rubber feet */
 if(typeof panel!='undefined'){const gl=new THREE.Mesh(new THREE.PlaneGeometry(6.4,5.3),new THREE.MeshBasicMaterial({map:T(128,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.35,'rgba(255,255,255,.10)');g.addColorStop(.42,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.06)');g.addColorStop(.66,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}),transparent:true,depthWrite:false}));gl.position.set(0,.04,1.95);sc.add(gl)}}   /* diagonal glass glare */
/* real depth on the parts themselves: finned heatsinks, ribbed shrouds, RAM spreaders, heat-pipes, PSU ports */
function parts3D(){if(typeof grp=='undefined'||grp.mobo.userData.rl3)return;grp.mobo.userData.rl3=1;const g=grp.mobo,al={metalness:.85,roughness:.3},cu={metalness:.9,roughness:.25};
 if(grp.nvme){const q=grp.nvme;B(q,330,204,88,20,.11,.22,0x9aa1ad,al)}   /* M.2 heat spreader (plain plate) */
 ['ram1','ram2','ram3','ram4'].forEach(k=>{const q=grp[k];if(!q)return;B(q,463,73,16,99,.12,.62,0x3a4058,al)});   /* DIMM spreader plate */
 if(grp.psu){const q=grp.psu;
  for(let i=0;i<8;i++)B(q,262+i*10,446,3,98,.06,.62,0x20242d)}   /* side vent slats */
 if(typeof coolV!='undefined'){const st=coolV.stock;if(st)for(let i=0;i<20;i++){const a=i/20*6.283,m=new THREE.Mesh(new THREE.BoxGeometry(.05,.17,.14),M(0x7d8490,0,al));m.position.copy(V3(400+Math.cos(a)*40,120+Math.sin(a)*40,.5));m.rotation.z=-a;st.add(m)}   /* stock cooler radial fins */
  const air=coolV.air;if(air)for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.95,10),M(0xc26a3a,0,cu));c.position.copy(V3(374+i*17,120,.5));air.add(c)}   /* copper heat-pipes */
 }}
const GLOW=[0xa3202a,0x1f58b8,0x7f8a9a,0xc98b00,0x1f8a4c,0x6d3fa0];
function room(){if(typeof sc=='undefined'||sc.userData.rlRoom)return;sc.userData.rlRoom=1;
 const L=(c,i,d,x,y,z)=>{const p=new THREE.PointLight(c,i,d,2);p.position.set(x,y,z);sc.add(p)};
 L(0xffd9a8,.9,26,0,7.5,2);L(0xff4fd8,.7,20,-17,1,-8);L(0x2de2ff,.7,20,17,1,-8);          /* warm key + magenta/cyan mood fill */
 hemi.intensity=.9;L(0xffe2b8,.6,22,-12,-2,8);L(0xffe2b8,.6,22,12,-2,8);L(0xffffff,.5,24,0,3,12);   /* lift the dark floor/walls */
 [[0,-6.7,-11.95,44,0],[-21.95,-6.7,0,40,Math.PI/2],[21.95,-6.7,0,40,-Math.PI/2]].forEach(([x,y,z,w,ry])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,.6,.12),M(0x2a1d14,0,{roughness:.6,metalness:0}));b.position.set(x,y,z);b.rotation.y=ry;sc.add(b)});   /* baseboards */
 const em=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);sc.add(m);return m};
 /* desk lamp + mug + plant */
 /* real 3D props: tool pegboard, stool, crates, tall plant */
 {const g=new THREE.Group();g.position.set(0,3.4,-11.8);sc.add(g);const wm=M(0x6b4a2b,0,{roughness:.7,metalness:0});
  const bd=new THREE.Mesh(new THREE.BoxGeometry(4.4,2.6,.12),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,map:T(256,150,(c,w,h)=>{c.fillStyle='#d9c8a0';c.fillRect(0,0,w,h);c.fillStyle='rgba(60,40,20,.45)';for(let y=6;y<h;y+=10)for(let x=6;x<w;x+=10){c.beginPath();c.arc(x,y,1.6,0,7);c.fill()}})}));g.add(bd);
  [[0,1.33,4.6,.1],[0,-1.33,4.6,.1],[-2.25,0,.1,2.76],[2.25,0,.1,2.76]].forEach(([x,y,w,h])=>{const f=new THREE.Mesh(new THREE.BoxGeometry(w,h,.2),wm);f.position.set(x,y,.04);g.add(f)});
  const steel=M(0xaab1bf,0,{metalness:.7,roughness:.3}),mk=(geo,m,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;g.add(o);return o};
  [[-1.7,0xe5484d],[-1.3,0xf5b942],[-.9,0x2a6fdb]].forEach(([x,c])=>{mk(new THREE.CylinderGeometry(.07,.07,.5,10),M(c,0,{roughness:.5,metalness:0}),x,.45,.2);mk(new THREE.CylinderGeometry(.018,.018,.55,8),steel,x,-.1,.2)});   /* screwdrivers */
  [-.2,.3].forEach((x,i)=>{mk(new THREE.BoxGeometry(.12,.8,.06),M(i?0xe5484d:0x2a6fdb,0,{roughness:.5,metalness:0}),x,.3,.18,i?.08:-.08);mk(new THREE.BoxGeometry(.2,.28,.05),steel,x+(i?.01:-.01),-.2,.18)});   /* pliers */
  mk(new THREE.BoxGeometry(.14,1.1,.05),steel,1.0,.2,.18,.1);mk(new THREE.TorusGeometry(.16,.045,8,16),steel,1.04,.82,.18);   /* wrench */
  mk(new THREE.BoxGeometry(.09,.9,.07),wm,1.7,.1,.18);mk(new THREE.BoxGeometry(.5,.2,.14),steel,1.7,.65,.18)}   /* hammer */
 {const st=new THREE.Group();st.position.set(-6.5,-7,7);sc.add(st);const m=M(0x20242d,0,{metalness:.5,roughness:.5});
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.2,24),M(0xb3121f,0,{roughness:.6,metalness:0}));top.position.y=2.6;st.add(top);
  [0,1,2].forEach(i=>{const a=i*2.094,l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.6,8),m);l.position.set(Math.cos(a)*.6,1.3,Math.sin(a)*.6);l.rotation.z=-Math.cos(a)*.12;l.rotation.x=Math.sin(a)*.12;st.add(l)});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.65,.04,6,24),m);ring.rotation.x=Math.PI/2;ring.position.y=1;st.add(ring)}
 [[-15,-9.5,0],[-13.1,-9.5,.15],[-14,-9.5,1.6,.9]].forEach(([x,z,ry,up],i)=>{const sz=i==2?1.5:1.8,c=new THREE.Mesh(new THREE.BoxGeometry(sz,sz*.8,sz),M(0xa57c4a,0,{roughness:.85,metalness:0}));c.position.set(x,-7+sz*.4+(up?1.4:0),z);c.rotation.y=ry;c.castShadow=true;sc.add(c);
  const band=new THREE.Mesh(new THREE.BoxGeometry(sz+.03,.14,sz+.03),M(0x5a3a22,0,{roughness:.9,metalness:0}));band.position.copy(c.position);band.rotation.y=ry;sc.add(band)});   /* crates */
 {const g=new THREE.Group();g.position.set(17,-7,-9);sc.add(g);const pot=new THREE.Mesh(new THREE.CylinderGeometry(.9,.65,1.4,18),M(0xb5603a,0,{roughness:.8,metalness:0}));pot.position.y=.7;g.add(pot);
  const lm=M(0x2f9e4f,0,{roughness:.7,metalness:0});for(let k=0;k<14;k++){const a=k/14*6.28,l=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),lm);l.scale.set(.28,1.8,.08);l.position.set(Math.cos(a)*.35,2.4+(k%4)*.35,Math.sin(a)*.35);l.rotation.z=Math.cos(a)*.5;l.rotation.x=-Math.sin(a)*.5;g.add(l)}}
 /* ---- wall decor so the long side walls aren't empty: posters, clock, shelves, arcade cabinet, bookcase, bean bag, fridge, whiteboard ---- */
 {const bx=(g,w,h,d,c,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,0,Object.assign({roughness:.7,metalness:0},o)));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  const wall=(x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;sc.add(g);return g};   /* local +z = out of the wall */
  const poster=(g,x,y,w,h,draw)=>{bx(g,w+.35,h+.35,.14,0x2a1d14,x,y,.07);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:T(256,Math.round(256*h/w),draw),roughness:.55}));p.position.set(x,y,.15);g.add(p)};
  const FNT='bold 22px "Sign Mitr",sans-serif';
  const LW=wall(-21.9,0,0,Math.PI/2),RW=wall(21.9,0,0,-Math.PI/2);   /* local x runs along the wall (left wall: +x = +z world... mirrored on right) */
  poster(LW,-13.5,1,3.2,4.2,(c,w,h)=>{c.fillStyle='#0f3868';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.18)';for(let i=0;i<w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}for(let j=0;j<h;j+=16){c.beginPath();c.moveTo(0,j);c.lineTo(w,j);c.stroke()}
   c.strokeStyle='#cfe8ff';c.lineWidth=2;c.strokeRect(40,70,176,150);c.strokeRect(60,90,50,50);c.strokeRect(130,90,70,24);[0,1,2,3].forEach(i=>c.strokeRect(130+i*18,126,10,70));c.beginPath();c.arc(85,185,22,0,7);c.stroke();c.fillStyle='#cfe8ff';c.font=FNT;c.textAlign='center';c.fillText('MOTHERBOARD',w/2,40);c.font='14px "Sign Mitr",sans-serif';c.fillText('ANATOMY · REV.A',w/2,h-24)});
  poster(LW,-9.5,1,3.2,4.2,(c,w,h)=>{c.fillStyle='#0a0a12';c.fillRect(0,0,w,h);const sp=['..x.....x..','...x...x...','..xxxxxxx..','.xx.xxx.xx.','xxxxxxxxxxx','x.xxxxxxx.x','x.x.....x.x','...xx.xx...'];c.fillStyle='#39ff88';sp.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch=='x')c.fillRect(46+i*15,70+j*15,13,13)}));c.fillStyle='#fff';c.font='bold 26px monospace';c.textAlign='center';c.fillText('INSERT COIN',w/2,h-60);c.fillStyle='#ffd319';c.font='16px monospace';c.fillText('1 PLAYER READY',w/2,h-34)});
  poster(LW,-5.5,1,3.2,4.2,(c,w,h)=>{c.fillStyle='#f2e3c4';c.fillRect(0,0,w,h);c.fillStyle='#e5484d';c.fillRect(0,h*.58,w,h*.42);c.fillStyle='#14181f';c.font='bold 52px "Sign Mitr",sans-serif';c.textAlign='center';['BUILD','BENCH','BOOT'].forEach((t,i)=>c.fillText(t,w/2,70+i*58));c.fillStyle='#fff';c.font='15px "Sign Mitr",sans-serif';c.fillText('PC BUILD LAB · EST. 2026',w/2,h-26)});
  poster(LW,-2.4,1,3.2,4.2,(c,w,h)=>{c.fillStyle='#1b1030';c.fillRect(0,0,w,h);const cols=['#4ade80','#22d3ee','#a78bfa','#f472b6','#facc15'];cols.forEach((cl,i)=>{const bh=30+i*28;c.fillStyle=cl;c.fillRect(30+i*40,h-60-bh,28,bh)});c.fillStyle='#fff';c.font=FNT;c.textAlign='center';c.fillText('GPU EVOLUTION',w/2,38);c.font='13px "Sign Mitr",sans-serif';c.fillText('FPS ▲  GEN 1 → GEN 5',w/2,h-30)});
  /* wall clock */
  {const cg=new THREE.Group();cg.position.set(0,5.2,.1);LW.add(cg);const face=new THREE.Mesh(new THREE.CircleGeometry(1.25,32),new THREE.MeshStandardMaterial({color:0xf7f2e6,roughness:.5}));face.position.z=.08;cg.add(face);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(1.27,.1,8,32),M(0x2a1d14,0,{roughness:.5,metalness:.2}));rim.position.z=.08;cg.add(rim);
   for(let i=0;i<12;i++){const a=i/12*6.283,t=new THREE.Mesh(new THREE.BoxGeometry(.06,i%3?.14:.24,.02),M(0x222222,0));t.position.set(Math.sin(a)*1.05,Math.cos(a)*1.05,.1);t.rotation.z=-a;cg.add(t)}
   const hand=(l,w,a)=>{const h=new THREE.Mesh(new THREE.BoxGeometry(w,l,.03),M(0x1a1a1a,0));h.position.set(Math.sin(a)*l/2,Math.cos(a)*l/2,.12);h.rotation.z=-a;cg.add(h)};hand(.7,.1,-1.0);hand(1.0,.06,1.0)}
  /* floating shelf with retro goodies */
  {const sx=-8,sy=5.2;   /* high shelf above the posters (z 4..12), clear of the arcade cabinet and bookcase */
   bx(LW,8,.22,1.3,0x6b4a2b,sx,sy,.65);const it=[[-1.2,.5,.5,.9,0xe5484d],[-.2,.5,.6,.6,0x2a6fdb],[.9,.5,.55,.7,0xf5b942]];it.forEach(([x,w,h,d,c])=>bx(LW,w,h,d,c,sx+x*1.3,sy+.11+h/2,.65));   /* boxed games */
   const f=new THREE.Mesh(new THREE.SphereGeometry(.38,14,12),M(0xffd1a6,0,{roughness:.6}));f.position.set(sx+3,sy+.11+.38,.65);LW.add(f);
   const pot=new THREE.Mesh(new THREE.CylinderGeometry(.32,.25,.45,14),M(0xb5603a,0,{roughness:.8}));pot.position.set(sx-3,sy+.11+.22,.65);LW.add(pot);for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.25,8,6),M(0x2f9e4f,0,{roughness:.7}));l.scale.set(.4,1.4,.12);const a=i/5*6.28;l.position.set(sx-3+Math.cos(a)*.14,sy+.11+.7,.65+Math.sin(a)*.14);l.rotation.z=Math.cos(a)*.5;LW.add(l)}}
  /* arcade cabinet */
  {const g=wall(-20.7,-7,-1,Math.PI/2);bx(g,2.4,5.4,2,0x2c1b4a,0,2.7,1);bx(g,2.4,1.1,2.1,0x161022,0,5.1,1.02);bx(g,2.0,.12,1.2,0x24153f,0,2.45,1.7).rotation.x=-.25;
   const scrn=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.5),new THREE.MeshBasicMaterial({map:T(160,128,(c,w,h)=>{c.fillStyle='#050816';c.fillRect(0,0,w,h);c.fillStyle='#ffd319';for(let i=0;i<7;i++)c.fillRect(20+i*20,20+(i%2)*8,12,10);c.fillStyle='#39ff88';c.fillRect(w/2-8,h-26,16,12);c.fillStyle='#fff';c.font='bold 14px monospace';c.textAlign='center';c.fillText('HI-SCORE 99999',w/2,h-6)})}));scrn.position.set(0,3.4,2.02);g.add(scrn);
   const mq=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.8),new THREE.MeshBasicMaterial({map:T(256,96,(c,w,h)=>{c.fillStyle='#e5484d';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 46px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PC ARCADE',w/2,h/2,232)})}));mq.position.set(0,5.1,2.08);g.add(mq);
   bx(g,.09,.4,.09,0xdddddd,-.5,2.7,1.8);const ball=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),M(0xe5484d,0));ball.position.set(-.5,2.95,1.8);g.add(ball);[.2,.55].forEach((x,i)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.06,12),M(i?0x2a6fdb:0xf5b942,0));b.position.set(x,2.55,1.82);g.add(b)})}
  /* bookcase */
  {const g=wall(-21.3,-7,-6.3,Math.PI/2),bc=[0xe5484d,0x2a6fdb,0xf5b942,0x2f9e4f,0x8b5cf6,0xf472b6,0xeeeeee];bx(g,5,6.6,.2,0x6b4a2b,0,3.3,.1);[-2.43,2.43].forEach(x=>bx(g,.14,6.6,1.2,0x6b4a2b,x,3.3,.6));   /* open front, so the books show */
   [0,1,2,3].forEach(r=>{const y=.5+r*1.6;bx(g,4.7,.1,1.1,0x7a5632,0,y,.62);let x=-2.2;for(let i=0;i<14&&x<2.1;i++){const w=.14+Math.random()*.14,h=.8+Math.random()*.5;bx(g,w,h,.7,bc[(Math.random()*bc.length)|0],x+w/2,y+.05+h/2,.6);x+=w+.03}});
   bx(g,4.9,.1,1.2,0x7a5632,0,6.6,.6)}
  /* bean bag + mini fridge */
  {const bb=new THREE.Mesh(new THREE.SphereGeometry(1.5,18,14),M(0x1d8f95,0,{roughness:.85}));bb.scale.set(1.2,.75,1.1);bb.position.set(-17,-5.9,6);bb.rotation.y=.5;bb.castShadow=true;sc.add(bb);
   const g=wall(-20.7,-7,3.6,Math.PI/2);bx(g,1.7,2.8,1.7,0xe8ecef,0,1.4,.85,{roughness:.35,metalness:.2});bx(g,.07,1.2,.1,0x888888,.65,1.9,1.72);bx(g,1.72,.04,1.72,0x9aa0a8,0,1.55,.85);
   [[-.4,2.3,0xe5484d],[.2,2.5,0x2a6fdb],[.5,2.1,0xf5b942]].forEach(([x,y,c])=>bx(g,.28,.28,.03,c,x,y,1.72))}
  /* right wall: whiteboard + two small posters */
  {bx(RW,7,3.6,.12,0x9aa0a8,-3,1.5,.06);const wb=new THREE.Mesh(new THREE.PlaneGeometry(6.6,3.3),new THREE.MeshStandardMaterial({map:T(320,160,(c,w,h)=>{c.fillStyle='#f7f9fb';c.fillRect(0,0,w,h);c.strokeStyle='#2a6fdb';c.lineWidth=3;c.font='bold 20px "Sign Mitr",sans-serif';c.fillStyle='#2a6fdb';c.fillText('TODAY\'S BUILDS',16,30);c.fillStyle='#14181f';c.font='15px "Sign Mitr",sans-serif';['☐ Ryzen gaming rig','☑ Office mini-PC','☐ RTX streamer box','☑ Cable management!'].forEach((t,i)=>c.fillText(t,20,64+i*26));c.strokeStyle='#e5484d';c.strokeRect(190,50,110,70);c.beginPath();c.moveTo(210,80);c.lineTo(250,100);c.lineTo(290,70);c.stroke()}),roughness:.3}));wb.position.set(-3,1.5,.14);RW.add(wb);
   bx(RW,6.8,.12,.3,0x777777,-3,-.45,.2);[-5,-4.2,-3.4].forEach((x,i)=>bx(RW,.12,.5,.12,[0xe5484d,0x2a6fdb,0x1a1a1a][i],x,-.3,.22));
   poster(RW,4,1.2,2.6,3.4,(c,w,h)=>{c.fillStyle='#14532d';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 44px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText('CTRL',w/2,90);c.fillText('ALT',w/2,150);c.fillStyle='#ffd319';c.fillText('DEL',w/2,210);c.fillStyle='#bbf7d0';c.font='15px "Sign Mitr",sans-serif';c.fillText('when in doubt, reboot',w/2,h-26)});
   poster(RW,8.2,1.2,2.6,3.4,(c,w,h)=>{c.fillStyle='#3b1d6e';c.fillRect(0,0,w,h);c.fillStyle='#ffd319';c.beginPath();c.arc(w/2,100,48,0,7);c.fill();c.fillStyle='#3b1d6e';c.beginPath();c.arc(w/2+14,90,40,0,7);c.fill();c.fillStyle='#fff';c.font='bold 30px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText('NIGHT SHIFT',w/2,190);c.font='15px "Sign Mitr",sans-serif';c.fillText('overclock responsibly',w/2,h-26)})}}
 const lamp=new THREE.Group();lamp.position.set(8.6,-2.78,-4.4);const mt=M(0x20242d,0,{metalness:.6,roughness:.4});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.5,.55,.12,20),mt);base.position.set(0,.06,0);lamp.add(base);
 const arm=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.2,8),mt);arm.position.set(0,1.2,0);arm.rotation.z=.25;lamp.add(arm);
 const hd=new THREE.Mesh(new THREE.ConeGeometry(.45,.6,20,1,true),M(0xffcc66,0,{side:THREE.DoubleSide,roughness:.5}));hd.position.set(-.5,2.3,0);hd.rotation.z=.9;lamp.add(hd);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),new THREE.MeshBasicMaterial({color:0xfff2c0}));bulb.position.set(-.62,2.2,0);lamp.add(bulb);sc.add(lamp);
 const sp=new THREE.PointLight(0xffd59a,.8,12,2);sp.position.set(8,-.3,-3.8);sc.add(sp);
 const mug=new THREE.Mesh(new THREE.CylinderGeometry(.28,.25,.5,18),M(0xe8e2d4,0,{roughness:.4,metalness:0}));mug.position.set(7.3,-2.5,-3.2);sc.add(mug);
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.38,.3,.5,14),M(0xb5603a,0,{roughness:.8,metalness:0}));pot.position.set(-9,-2.52,-4.6);sc.add(pot);
 for(let i=0;i<7;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),M(0x2f9e4f,0,{roughness:.7,metalness:0}));l.scale.set(.5,1.4,.15);const a=i/7*6.28;l.position.set(-9+Math.cos(a)*.22,-1.95+(i%3)*.12,-4.6+Math.sin(a)*.22);l.rotation.z=Math.cos(a)*.5;l.rotation.x=-Math.sin(a)*.5;sc.add(l)}}
/* storefront interior: beams + pendant lamps, rug, plants, baseboards, warm LED cove, wall frames */
function shopDecor(){if(typeof Shop=='undefined'||!Shop.scene||Shop.scene.userData.rl)return;const S=Shop.scene;S.userData.rl=1;
 const mt=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0,emissive:c,emissiveIntensity:.3},o));   /* slight self-light so street props stay readable at night */
 const add=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;S.add(o);return o};
 const bx=(w,h,d,c,x,y,z,o)=>add(new THREE.BoxGeometry(w,h,d),typeof c=='number'?mt(c,o):c,x,y,z);
 const wood=mt(0x5a3a22,{roughness:.7});
 [-1,1].forEach(sg=>{bx(.07,.26,9.5,wood,sg*5.96,.13,-.25);bx(.05,.05,9.5,new THREE.MeshBasicMaterial({color:0xffd9a0}),sg*5.95,3.72,-.25)});   /* baseboards + warm LED cove */
 const rug=add(new THREE.PlaneGeometry(3.6,2.35),new THREE.MeshStandardMaterial({roughness:1,map:T(512,336,(x,w,h)=>{x.fillStyle='#3b5a7a';x.fillRect(0,0,w,h);noise(x,w,h,9000,.12);x.strokeStyle='#f5c542';x.lineWidth=10;x.strokeRect(22,22,w-44,h-44);x.strokeStyle='#e8553d';x.lineWidth=5;x.strokeRect(44,44,w-88,h-88);x.fillStyle='#2de2ff';x.beginPath();x.moveTo(w/2,92);x.lineTo(w/2+70,h/2);x.lineTo(w/2,h-92);x.lineTo(w/2-70,h/2);x.fill();x.fillStyle='#3b5a7a';x.beginPath();x.moveTo(w/2,130);x.lineTo(w/2+36,h/2);x.lineTo(w/2,h-130);x.lineTo(w/2-36,h/2);x.fill()})}),-.4,.012,-.8);rug.rotation.x=-Math.PI/2;
 /* proper product shelving: back-wall unit, dressed left-wall shelf, centre display island */
 {const PM=typeof World!='undefined'&&World.productMat,wd=mt(0x6b4a2b,{roughness:.7}),wd2=mt(0x3b2a1c,{roughness:.8}),led=new THREE.MeshBasicMaterial({color:0xffe2b0});
  const SZ={0:[.5,.3,.36],1:[.28,.28,.28],2:[.2,.38,.12],3:[.28,.2,.2],4:[.44,.26,.3],5:[.34,.34,.12]};   /* GPU CPU RAM SSD PSU FAN */
  const tag=(x,y,z,ry,txt,col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.1),new THREE.MeshBasicMaterial({map:T(256,38,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 24px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+1)})}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)};
  const row=(x0,x1,y,z,dir,k,rowTag,col)=>{const [bw,bh,bd]=SZ[k],gap=.05,n=Math.floor((x1-x0)/(bw+gap));for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n;const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),World.productMats?World.productMats(k,dir>0?'-z':'+z'):PM?PM(k):mt(0x888888));b.position.set(x,y+.03+bh/2,z);b.rotation.y=(Math.random()-.5)*.06;b.castShadow=true;S.add(b);if(Shop.infoBox)Shop.infoBox(b,k)}tag((x0+x1)/2,y-.01,z-dir*.24,dir>0?Math.PI:0,rowTag,col)};
  /* back-wall unit (x -4.5..-0.6 at z 4.2, facing the shop) */
  {const x0=-4.5,x1=-.6,z=4.2,ys=[.45,.95,1.45,1.95],cats=[[4,'PSU','#1f8a4c'],[0,'GPU','#a3202a'],[1,'CPU','#1f58b8'],[2,'RAM','#6d3fa0']];
   bx(x1-x0+.1,2.45,.05,wd2,(x0+x1)/2,1.22,z+.2);[x0,(x0+x1)/2,x1].forEach(x=>bx(.06,2.45,.42,wd,x,1.22,z));bx(x1-x0+.1,.06,.46,wd,(x0+x1)/2,2.45,z);
   ys.forEach((y,i)=>{bx(x1-x0,.05,.42,wd,(x0+x1)/2,y,z);bx(x1-x0-.1,.025,.025,led,(x0+x1)/2,y-.04,z-.19);[[x0+.08,(x0+x1)/2-.07],[(x0+x1)/2+.07,x1-.08]].forEach(([a,b])=>row(a,b,y,z+.02,1,cats[i][0],cats[i][1],cats[i][2]))})}
  /* left-wall shelf: back board, uprights, under-shelf light */
  bx(.04,2.5,4.9,wd2,-5.95,1.25,-1.4);[-3.75,-1.4,.95].forEach(z=>bx(.5,2.5,.05,wd,-5.7,1.25,z));[.55,1.35,2.15].forEach(y=>bx(.02,.025,4.5,led,-5.5,y-.05,-1.4));
  /* centre island: low display table with a tiered stack of parts + a sign */
  {const g=new THREE.Group();g.position.set(-3.7,0,-1.5);S.add(g);const b=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;g.add(o)};
   b(1.7,.7,.9,wd2,0,.35,0);b(1.8,.06,1.0,wd,0,.72,0);b(1.7,.02,.02,led,0,.69,.46);
   [-.6,-.2,.2,.6].forEach((x,i)=>{const k=[0,4,1,3][i],[bw,bh,bd]=SZ[k];for(let j=0;j<2;j++){const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),PM?PM(k):mt(0x888888));m.position.set(x,.75+bh/2+j*bh,-.15+j*.0);g.add(m)}});
   const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.32),new THREE.MeshBasicMaterial({map:T(512,126,(c,w,h)=>{c.fillStyle='#b3121f';c.fillRect(0,0,w,h);c.strokeStyle='#ffe9a8';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#fff';c.font='bold 64px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('NEW ARRIVAL',w/2,h/2+4)}),side:THREE.DoubleSide}));sg.position.set(0,1.55,.2);g.add(sg);
   [-.55,.55].forEach(x=>b(.03,.8,.03,wd2,x,1.12,.2))}}
 /* counter top: register, bell, tip jar, tablet, succulent, mug */
 {const mk=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=true;S.add(o);return o},top=1.08,dk=mt(0x20242d,{roughness:.5}),mtl=mt(0xc9ced8,{metalness:.6,roughness:.3});
  mk(new THREE.BoxGeometry(.5,.14,.4),dk,1.2,top+.07,1.72);const scn=mk(new THREE.BoxGeometry(.34,.24,.04),dk,1.2,top+.3,1.6);scn.rotation.x=-.25;mk(new THREE.PlaneGeometry(.28,.17),new THREE.MeshBasicMaterial({color:0x4fd1c5}),1.2,top+.3,1.578).rotation.set(-.25,Math.PI,0);
  mk(new THREE.BoxGeometry(.5,.05,.3),mtl,1.2,top+.025,1.9);                                            /* card reader */
  mk(new THREE.CylinderGeometry(.09,.1,.04,16),mtl,2.0,top+.02,1.75);mk(new THREE.SphereGeometry(.07,12,8,0,6.3,0,1.6),mtl,2.0,top+.04,1.75);   /* service bell */
  mk(new THREE.CylinderGeometry(.11,.11,.26,16),new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:.35,roughness:.1}),2.6,top+.13,1.65);mk(new THREE.CylinderGeometry(.09,.09,.08,12),mt(0xffd166),2.6,top+.06,1.65);   /* tip jar */
  const tb=mk(new THREE.BoxGeometry(.3,.02,.22),dk,3.1,top+.01,1.85);tb.rotation.y=.3;mk(new THREE.PlaneGeometry(.26,.18),new THREE.MeshBasicMaterial({color:0x7cff6b}),3.1,top+.025,1.85).rotation.set(-Math.PI/2,0,-.3);
  mk(new THREE.CylinderGeometry(.09,.07,.12,12),mt(0xe8e2d4),3.6,top+.06,1.7);{const leaf=mt(0x2f9e4f,{roughness:.8});[0,1,2,3,4].forEach(i=>mk(new THREE.SphereGeometry(.06,8,6),leaf,3.6+Math.cos(i*1.26)*.05,top+.16+(i%2)*.04,1.7+Math.sin(i*1.26)*.05))}   /* own leaf: the shared one below is declared later (was a TDZ crash that skipped the rest of shopDecor) */
  mk(new THREE.CylinderGeometry(.05,.045,.09,12),mt(0xe5484d),3.85,top+.05,1.9)}
 /* tables: price cards + a keyboard & mouse at the demo PC */
 {const card=(x,z,t,ry=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,.17),new THREE.MeshBasicMaterial({map:T(128,84,(c,w,h)=>{c.fillStyle='#fff8e0';c.fillRect(0,0,w,h);c.fillStyle='#b3121f';c.fillRect(0,0,w,18);c.fillStyle='#1d1a33';c.font='bold 40px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText(t,w/2,64)})}));m.position.set(x,.84,z);m.rotation.set(-.3,ry,0);S.add(m);bx(.01,.1,.01,0x333333,x,.8,z-.01)};
  [-4.1,-2.7].forEach((x,i)=>card(x,-3.85,['฿24K','฿35K'][i],Math.PI));[2.7,4.1].forEach((x,i)=>card(x,-3.85,['฿42K','฿59K'][i],Math.PI));
  bx(.5,.025,.17,0x1a1d24,-2.45,.775,1.28);bx(.07,.03,.1,0x1a1d24,-2.0,.78,1.3)}
 /* stacked PC cartons, floor lamp, wall clock */
 {const carton=(x,y,z,ry,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,emissive:0x222222,map:T(128,128,(c,cw,ch)=>{c.fillStyle='#c9a56b';c.fillRect(0,0,cw,ch);c.fillStyle='#8a6a3a';c.fillRect(0,ch/2-5,cw,10);c.fillStyle='#b3121f';c.fillRect(12,12,60,26);c.fillStyle='#fff';c.font='bold 20px "Sign Mitr",sans-serif';c.fillText('PC',24,32);c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<4;i++)c.fillRect(12,ch-50+i*9,70-i*8,3)})}));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;S.add(m)};
  carton(4.5,.4,3.6,.1,.7,.8,.5);carton(3.8,.4,3.7,-.15,.7,.8,.5);carton(4.15,1.1,3.65,.05,.7,.6,.5);
  const lamp=new THREE.Group();lamp.position.set(5.3,0,3.95);S.add(lamp);const lm2=mt(0x20242d,{metalness:.5,roughness:.4});
  [[.22,.03,0],[.02,1.5,.75]].forEach(([r,h,y])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),lm2);c.position.y=y||.015;lamp.add(c)});
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.18,.3,.34,16,1,true),new THREE.MeshStandardMaterial({color:0xffe9b0,emissive:0xffd68a,emissiveIntensity:.9,side:THREE.DoubleSide}));sh.position.y=1.6;lamp.add(sh);
  const clk=new THREE.Mesh(new THREE.CircleGeometry(.28,28),new THREE.MeshBasicMaterial({map:T(128,128,(c,w,h)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=6;c.stroke();c.lineCap='round';c.beginPath();c.moveTo(64,64);c.lineTo(64,28);c.moveTo(64,64);c.lineTo(88,74);c.stroke();c.fillStyle='#b3121f';c.beginPath();c.arc(64,64,5,0,7);c.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(64+Math.sin(a)*50,64-Math.cos(a)*50);c.lineTo(64+Math.sin(a)*57,64-Math.cos(a)*57);c.lineWidth=4;c.stroke()}})}));clk.position.set(5.93,2.75,2.7);clk.rotation.y=-Math.PI/2;S.add(clk);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.29,.025,8,28),mt(0x20242d));rim.position.set(5.92,2.75,2.7);rim.rotation.y=-Math.PI/2;S.add(rim)}
 [[-5.35,-4.35]].forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,0,z);S.add(g);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(.26,.2,.42,16),mt(i%2?0xe8e2d4:0xb5603a));pot.position.y=.21;g.add(pot);
  const lm=mt(0x2f9e4f,{roughness:.7});for(let k=0;k<9;k++){const a=k/9*6.28,l=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),lm);l.scale.set(.32,1.5,.12);l.position.set(Math.cos(a)*.14,.8+(k%3)*.12,Math.sin(a)*.14);l.rotation.z=Math.cos(a)*.45;l.rotation.x=-Math.sin(a)*.45;g.add(l)}});
 /* facade: window flower boxes, door planters, welcome mat, string lights */
 const leaf=mt(0x2f9e4f,{roughness:.8}),bloom=[0xff4d6d,0xffd166,0xff9ff3,0xffffff];
 [-3.42,3.42].forEach((x,k)=>{bx(3.5,.24,.34,0x6b4226,x,.64,-5.32);for(let i=0;i<14;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),i%2?mt(bloom[(i+k)%4],{roughness:.6}):leaf);f.position.set(x-1.6+i*.245,.82+(i%3)*.04,-5.32+((i%2)-.5)*.1);S.add(f)}});
 [-1.8,1.8].forEach((x,i)=>{const g=new THREE.Group();g.position.set(x,0,-5.55);S.add(g);const p=new THREE.Mesh(new THREE.CylinderGeometry(.3,.24,.5,16),mt(i?0x2d3748:0xe8e2d4,{roughness:.5}));p.position.y=.25;g.add(p);
  for(let k=0;k<5;k++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.3-k*.03,1),leaf);b.position.set((k%2?.06:-.06),.62+k*.2,0);b.scale.set(1,.9,1);g.add(b)}});
 const mat=add(new THREE.PlaneGeometry(1.5,.8),new THREE.MeshStandardMaterial({roughness:1,map:T(256,136,(c,w,h)=>{c.fillStyle='#b3121f';c.fillRect(0,0,w,h);c.strokeStyle='#ffe9a8';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#fff';c.font='bold 40px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('WELCOME',w/2,h/2)})}),0,.016,-5.55);mat.rotation.x=-Math.PI/2;
 {const n=22,bm=new THREE.MeshBasicMaterial({color:0xfff0b8}),wire=[];for(let i=0;i<n;i++){const t=i/(n-1),x=-5.9+t*11.8,y=2.5-Math.sin(t*Math.PI*4)*0+(-.18)*Math.abs(Math.sin(t*Math.PI*4));const b=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),bm);b.position.set(x,y,-6.12);S.add(b)}}
 /* street across the road: flower pots, café tables with umbrellas, pennant bunting */
 const UC=[0xff6b81,0xffd166,0x4fd1c5,0xa29bfe,0xff9f43];
 for(let i=0;i<10;i++){const cx=-27+i*6;
  [-2.3,2.3].forEach((dx,k)=>{const g=new THREE.Group();g.position.set(cx+dx,.12,-17.7);S.add(g);const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.17,.34,12),mt(UC[(i+k)%5],{roughness:.6}));p.position.y=.17;g.add(p);
   for(let b=0;b<4;b++){const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.17,1),b%2?leaf:mt(bloom[(b+i)%4],{roughness:.6}));l.position.set((b%2?.07:-.07),.42+b*.09,(b>1?.05:-.05));g.add(l)}});
  if(i%3==1){const g=new THREE.Group();g.position.set(({1:-12,4:0,7:6})[i],.12,-16.5);   /* kept clear of the tree at x -19 and of the utility poles at x ±16.5 (the umbrella used to cut through them) */S.add(g);const col=UC[i%5];
   const t=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.05,18),mt(0xf5efe6));t.position.y=.72;g.add(t);const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.72,8),mt(0x555555));l.position.y=.36;g.add(l);
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.9,8),mt(0xdddddd));pole.position.set(0,.95,0);g.add(pole);
   const um=new THREE.Mesh(new THREE.ConeGeometry(.95,.4,16),mt(col,{side:THREE.DoubleSide,roughness:.7}));um.position.y=1.95;g.add(um);
   const wd=mt(0x8a5a3b,{roughness:.65}),fr=mt(0x2b2f36,{metalness:.5,roughness:.45}),B=(w,h,d,x,y,z,m,par)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o};
   [-1,1].forEach(sd=>{const c=new THREE.Group();c.position.set(sd*.72,0,0);c.rotation.y=sd>0?-Math.PI/2:Math.PI/2;g.add(c);   /* bistro chair facing the table: 4 legs, slatted seat, slatted back */
    [[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]].forEach(([x,z])=>B(.03,.44,.03,x,.22,z,fr,c));
    [-.12,0,.12].forEach(z=>B(.38,.03,.1,0,.45,z,wd,c));
    [-.16,.16].forEach(x=>B(.03,.42,.03,x,.66,-.17,fr,c));[.62,.76].forEach(y=>B(.36,.07,.025,0,y,-.175,wd,c))})}}
 /* street dressing: glowing shop fronts across the road (still lit at night), benches + bins on our side */
 const warm=new THREE.MeshBasicMaterial({color:0xffe0a8});
 for(let i=0;i<10;i++){const cx=-27+i*6;bx(5.2,.05,.05,warm,cx,3.09,-17.86);   /* tucked under the awning, above the name board: it used to run straight across the shop name */
  [-2.7,2.7].forEach(dx=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),warm);l.position.set(cx+dx,1.98,-17.8);S.add(l);bx(.04,.2,.04,0x222222,cx+dx,2.14,-17.88)})}
 const bench=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);   /* legs on the pavement (was floating 10 cm) */g.rotation.y=ry;S.add(g);const w=mt(0x8a5a3b,{roughness:.7}),m=mt(0x2d3748,{metalness:.5,roughness:.5});
  if(window.PROPG){[[PROPG.bench_wood,w],[PROPG.bench_iron,m]].forEach(([geo,mm])=>{const o=new THREE.Mesh(geo,mm);o.castShadow=true;o.receiveShadow=true;g.add(o)});return}   /* Blender bench (props3d.js) */
  [0,.14].forEach(o=>{const s=new THREE.Mesh(new THREE.BoxGeometry(1.6,.05,.14),w);s.position.set(0,.45,o-.1);g.add(s)});
  [0,.14,.28].forEach(o=>{const b=new THREE.Mesh(new THREE.BoxGeometry(1.6,.05,.1),w);b.position.set(0,.7+o*.8,-.26);b.rotation.x=-.15;g.add(b)});
  [-.7,.7].forEach(lx=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.06,.45,.5),m);l.position.set(lx,.22,-.08);g.add(l)})};
 [-9.6,9.6,16.8].forEach(x=>bench(x,-7.5,Math.PI));   /* street-furniture line by the kerb, between the trees, facing the road: shop doors and the arcade frontage stay clear */
 [-11,11].forEach((x,i)=>{if(window.PROPG){const col=i%2?0x2f9e4f:0x2a6fdb;[[PROPG.bin_body,mt(col,{roughness:.5})],[PROPG.bin_lid,mt(0x333333,{roughness:.6})],[PROPG.bin_slot,mt(0x080808)]].forEach(([geo,mm])=>{const o=new THREE.Mesh(geo,mm);o.position.set(x,0,-7.5);o.rotation.y=Math.PI;o.castShadow=true;S.add(o)});return}const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.19,.75,14),mt(i%2?0x2f9e4f:0x2a6fdb,{roughness:.5}));b.position.set(x,.38,-7.5);S.add(b);const lid=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.06,14),mt(0x333333));lid.position.set(x,.78,-7.5);S.add(lid)});
 const frame=(x,y,z,ry,c1,c2,t)=>{bx(.04,.62,.9,0x1a1a1a,x,y,z);const p=add(new THREE.PlaneGeometry(.8,.52),new THREE.MeshBasicMaterial({map:T(256,166,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,c1);g.addColorStop(1,c2);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.85)';c.font='bold 34px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText(t,w/2,h/2+12)})}),x+(x<0?.03:-.03),y,z,x<0?Math.PI/2:-Math.PI/2)};
 frame(5.93,2.9,1.2,0,'#c31432','#240b36','GPU')}   /* left wall stays clear: the WORKSHOP door label sits there */
const FX=[];
/* shop decor is hundreds of small static meshes, each with its own material: merge the plain-coloured ones into 4 vertex-coloured meshes (draw calls) */
const DECM={},decM=(k,ei,ds,mtl)=>DECM[k]||(DECM[k]=Object.assign(new THREE.MeshStandardMaterial({vertexColors:true,roughness:mtl?.35:.75,metalness:mtl?.6:.05,side:ds?THREE.DoubleSide:THREE.FrontSide}),{onBeforeCompile:s=>{s.fragmentShader=s.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;')}}),DECM[k].emissive.setScalar(ei),DECM[k]);   /* mt() glows in its own colour (emissive=color): keep that as emissive*vertex colour */
function mergeDecor(S,list){S.updateMatrixWorld(true);const buck={};
 list.forEach(r=>r.traverse(o=>{const m=o.material;if(!o.isMesh||o.userData.live||!m||Array.isArray(m)||m.type!='MeshStandardMaterial'||m.map||m.transparent||m.emissiveMap||(m.emissiveIntensity>0&&m.emissive.getHex()&&m.emissive.getHex()!=m.color.getHex()))return;
  const ei=m.emissive.getHex()?+m.emissiveIntensity.toFixed(2):0,k=[ei,m.side===THREE.DoubleSide,m.metalness>.4].join();(buck[k]=buck[k]||[]).push(o)}));
 const out=list.slice();
 for(const k in buck){const P=[],N=[],C=[];buck[k].forEach(o=>{const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),c=o.material.color,a=q.attributes.position.array,n=q.attributes.normal.array;
   for(let i=0;i<a.length;i+=3){P.push(a[i],a[i+1],a[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(c.r,c.g,c.b)}q.dispose();o.geometry.dispose();o.parent.remove(o)});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const [ei,ds,mtl]=k.split(','),M=new THREE.Mesh(geo,decM(k,+ei,ds=='true',mtl=='true'));M.castShadow=M.receiveShadow=true;S.add(M);out.push(M)}
 return out}
/* shop floor, round 2: an organised queue (numbered floor spots + rope barrier), a "PC of the month" showcase, a service board
   and tool pegboard behind the counter, and a hanging banner. Everything sits clear of the door->counter walking lines. */
/* the showcase build: a glass "fish tank" case you can see right through — lit board, liquid cooling with a temperature screen, upright graphics card, ten-coloured fans, sleeved cables */
function dreamPC(X,Y,Z){const pc=new THREE.Group();pc.position.set(X,Y,Z);
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5},o)),blk=M(0x181b24,{metalness:.45,roughness:.4}),dk=M(0x0b0d13),alu=M(0xcfd5e2,{metalness:.8,roughness:.25}),slv=[M(0xf4f6ff),M(0x9a86ff),M(0x45d6c8)],rgb=[0,1,2].map(()=>new THREE.MeshBasicMaterial({color:0xffffff}));
 const put=(g,m,x,y,z,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.castShadow=m===blk;pc.add(o);return o},B=(w,h,d,m,x,y,z)=>put(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const w=.5,h=.86,d=.74,L=-w/2,R=w/2,F=-d/2,K=d/2;
 /* frame: floor, roof, solid left wall and back; glass on the right and the front */
 B(w,.035,d,blk,0,.0175,0);B(w,.03,d,blk,0,h,0);B(.02,h,d,blk,L,h/2,0);B(w,h,.02,blk,0,h/2,K);[[R,K],[L,F]].forEach(([x,z])=>B(.026,h,.026,blk,x,h/2,z));
 B(.012,.012,d-.04,rgb[0],R-.012,.045,0);B(w-.04,.012,.012,rgb[0],0,.045,F+.012);B(.012,.012,d-.04,rgb[1],R-.012,h-.024,0);B(w-.04,.012,.012,rgb[1],0,h-.024,F+.012);
 for(let i=0;i<7;i++)B(.006,.5-i*.05,.012,rgb[i%3],L-.011,h/2,-.24+i*.08);   /* light bars on the solid side */
 B(.1,.3,.006,alu,-.14,.62,K+.011);for(let i=0;i<5;i++)B(.07,.022,.008,dk,-.14,.52+i*.05,K+.013);
 /* back wall of the chamber: graphite board with traces */
 const board=T(256,256,(c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1d2540');g.addColorStop(1,'#101526');c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle='rgba(125,211,252,.5)';c.lineWidth=2;for(let i=0;i<14;i++){const y=14+i*17;c.beginPath();c.moveTo(0,y);c.lineTo(60+i*7,y);c.lineTo(90+i*7,y+26);c.lineTo(W,y+26);c.stroke()}c.fillStyle='#e2b354';for(let i=0;i<40;i++)c.fillRect((i*61)%W,(i*97)%H,5,3);});
 put(new THREE.PlaneGeometry(.5,.54),new THREE.MeshBasicMaterial({map:board}),L+.045,.53,.06,Math.PI/2);B(.03,.55,.51,dk,L+.026,.53,.06);
 B(.05,.08,.3,alu,L+.07,.765,.1);B(.05,.2,.06,alu,L+.07,.62,.28);                                     /* power-stage heatsinks */
 [0,1,2,3].forEach(i=>{B(.075,.2,.016,dk,L+.085,.62,-.06-i*.03);B(.012,.2,.018,rgb[i%3],L+.128,.62,-.06-i*.03)});   /* memory */
 /* liquid cooler: pump with a little screen, two tubes, radiator and fans under the roof */
 put(new THREE.CylinderGeometry(.085,.085,.07,28),dk,L+.085,.61,.12,0,Math.PI/2);put(new THREE.TorusGeometry(.082,.009,8,32),rgb[2],L+.122,.61,.12,Math.PI/2);
 const lcd=T(128,128,(c)=>{c.fillStyle='#070b18';c.fillRect(0,0,128,128);c.textAlign='center';c.fillStyle='#7dd3fc';c.font='bold 20px "Sign Mitr",sans-serif';c.fillText('CPU',64,36);c.fillStyle='#fff';c.font='bold 46px "Sign Mitr",sans-serif';c.fillText('42°',68,82);c.fillStyle='#86efac';c.fillRect(34,96,42,6);c.fillStyle='#334155';c.fillRect(76,96,18,6)});
 put(new THREE.CircleGeometry(.072,28),new THREE.MeshBasicMaterial({map:lcd}),L+.1215,.61,.12,Math.PI/2);
 const tube=(p,r,m,n=16)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),n,r,7),m,0,0,0);
 [0,.045].forEach(o=>tube([[L+.1,.66,.1+o],[L+.24,.7,.06+o],[L+.27,.76,-.1+o],[L+.24,.8,-.2+o]],.013,dk));
 B(.3,.035,.62,dk,.02,.825,-.02);
 const fan=(x,y,z,r,ry,rx,m)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,0,'YXZ');g.updateMatrix();const a=(geo,mat,px=0,py=0,pz=0,rz=0)=>{const o=new THREE.Mesh(geo,mat);const mm=new THREE.Matrix4().makeRotationZ(rz);mm.setPosition(px,py,pz);o.geometry.applyMatrix4(mm.premultiply(g.matrix));pc.add(o)};
  a(new THREE.TorusGeometry(r,r*.1,8,30),m);a(new THREE.TorusGeometry(r*.3,r*.05,6,18),m,0,0,.004);a(new THREE.CircleGeometry(r*.28,18),dk,0,0,.003);for(let i=0;i<7;i++){const t=i*Math.PI*2/7;a(new THREE.PlaneGeometry(r*.62,r*.3),fanM,Math.cos(t)*r*.6,Math.sin(t)*r*.6,0,t+.35)}};
 const fanM=M(0x596180,{side:THREE.DoubleSide,roughness:.4});
 [-.21,-.02,.17].forEach((z,i)=>fan(.02,.795,z,.082,0,Math.PI/2,rgb[i]));        /* roof */
 [.2,.4,.6].forEach((y,i)=>{fan(.12,y+.02,K-.03,.082,Math.PI,0,rgb[(i+1)%3]);fan(.1,y+.02,K+.016,.085,0,0,rgb[(i+1)%3])});     /* back, seen from both sides */
 /* graphics card standing up, three fans to the glass */
 B(.07,.21,.56,dk,L+.15,.235,-.05);B(.012,.215,.57,alu,L+.185,.235,-.05);B(.014,.016,.57,rgb[1],L+.187,.335,-.05);[-.235,-.05,.135].forEach((z,i)=>fan(L+.198,.225,z,.076,Math.PI/2,0,rgb[i]));
 put(new THREE.PlaneGeometry(.3,.05),new THREE.MeshBasicMaterial({transparent:true,map:T(256,44,(c)=>{c.fillStyle='#fff';c.font='italic bold 34px "Sign Kanit",sans-serif';c.textAlign='center';c.fillText('NOVA X9',128,34)})}),L+.187,.366,-.05,Math.PI/2);
 B(.24,.09,.6,blk,.1,.08,.04);B(.004,.03,.4,rgb[2],.221,.09,.04);                                       /* power supply cover */
 for(let i=0;i<9;i++)tube([[.0+i*.004,.12,.1+i*.013],[-.02,.26+i*.006,.2+i*.008],[L+.16,.44+i*.004,.25+i*.004],[L+.07,.5+i*.012,.3]],.0055,slv[i%3],10);   /* sleeved cables */
 for(let i=0;i<6;i++)tube([[.04,.12,-.12+i*.013],[.03,.3,-.1+i*.013],[L+.15,.37,-.09+i*.013],[L+.14,.34,-.09+i*.013]],.0055,slv[i%3],10);
 const glass=new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.1,roughness:.04,metalness:.3,depthWrite:false});
 [[.004,h-.03,d-.02,R,0],[w-.02,h-.03,.004,0,F]].forEach(([a,b,c,x,z])=>{const o=B(a,b,c,glass,x,h/2,z);o.renderOrder=3});
 if(Shop.bake)Shop.bake(pc,true);pc.traverse(o=>{o.userData.live=1});
 /* turns slowly; its lights drift between teal, violet and pink */
 pc.children.find(o=>o.material===rgb[0]).onBeforeRender=()=>{const t=performance.now()/1000;pc.rotation.y=t*.35;rgb.forEach((m,i)=>m.color.setHSL(.68+.2*Math.sin(t*.5+i*1.6),.9,.64))};
 return pc}
function shopDecor2(){if(typeof Shop=='undefined'||!Shop.scene||Shop.scene.userData.rl2)return;const S=Shop.scene;S.userData.rl2=1;
 const g=new THREE.Group();S.add(g);const live=new THREE.Group();S.add(live);
 const mt=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o)),glow=c=>new THREE.MeshBasicMaterial({color:c});
 const add=(geo,m,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;par.add(o);return o};
 const bx=(w,h,d,m,x,y,z,par)=>add(new THREE.BoxGeometry(w,h,d),typeof m=='number'?mt(m):m,x,y,z,par);
 const pl=(w,h,map,x,y,z,ry=0,rx=0,par=g)=>{const o=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true}),x,y,z,par);o.rotation.set(rx,ry,0);o.castShadow=false;return o};
 const steel=mt(0xc9ced8,{metalness:.7,roughness:.3}),dark=mt(0x20242d,{roughness:.5});
 /* 1. queue: numbered floor spots on the customer slots + a rope barrier on the far side of the line */
 [[1.55,.7],[.15,.25],[-1.15,-.55]].forEach(([x,z],i)=>{const o=pl(.62,.62,T(128,128,(c,w,h)=>{c.fillStyle='#f5c542';c.beginPath();c.arc(64,64,60,0,7);c.fill();c.fillStyle='#1d1a33';c.beginPath();c.arc(64,64,48,0,7);c.fill();
  c.fillStyle='#f5c542';c.font='bold 54px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,64,60);c.font='bold 13px "Sign Mitr",sans-serif';c.fillText(i?'WAIT':'NEXT',64,96)}),x,.03,z,0,-Math.PI/2);o.rotation.z=Math.PI;o.receiveShadow=false;Object.assign(o.material,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,depthWrite:false});o.renderOrder=2});
 {const n=[-.42,.91],posts=[0,1,2,3].map(i=>{const u=i/3,x=-1.6+u*3.1+n[0]*.62,z=-.8+u*1.45+n[1]*.62;return[x,z]});
  posts.forEach(([x,z])=>{add(new THREE.CylinderGeometry(.16,.18,.04,16),steel,x,.02,z);add(new THREE.CylinderGeometry(.025,.025,.95,10),steel,x,.49,z);add(new THREE.SphereGeometry(.045,12,8),steel,x,.98,z);Shop.addObst(x,z,.14)});
  const rope=mt(0xb3121f,{roughness:.8});for(let i=0;i<3;i++){const [x0,z0]=posts[i],[x1,z1]=posts[i+1],cur=new THREE.CatmullRomCurve3([new THREE.Vector3(x0,.9,z0),new THREE.Vector3((x0+x1)/2,.72,(z0+z1)/2),new THREE.Vector3(x1,.9,z1)]);add(new THREE.TubeGeometry(cur,12,.022,6),rope,0,0,0)}
  pl(.5,.28,T(160,90,(c,w,h)=>{c.fillStyle='#1d1a33';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 26px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText('ต่อคิว',w/2,38);c.fillStyle='#f5c542';c.font='bold 20px "Sign Mitr",sans-serif';c.fillText('QUEUE',w/2,70)}),posts[0][0],1.12,posts[0][1],Math.PI)}
 /* 2. "PC of the month": round plinth, glass cube, slowly turning RGB tower, spotlight ring above */
 {const X=3.2,Z=-1.9;add(new THREE.CylinderGeometry(.62,.68,.5,32),mt(0x1d1a33,{roughness:.35}),X,.25,Z);add(new THREE.TorusGeometry(.64,.02,8,40),glow(0x4fd1c5),X,.5,Z).rotation.x=Math.PI/2;
  add(new THREE.BoxGeometry(.95,1.05,.95),new THREE.MeshStandardMaterial({color:0xdff3ff,transparent:true,opacity:.14,roughness:.05,metalness:.2,depthWrite:false}),X,1.03,Z,live).castShadow=false;
  live.add(dreamPC(X,.53,Z));
  add(new THREE.CylinderGeometry(.5,.5,.03,40),mt(0x2a2650,{roughness:.25,metalness:.5}),X,.515,Z);[.3,.42].forEach((r,i)=>add(new THREE.TorusGeometry(r+.16,.008,6,48),glow([0xff7ac6,0x8b7cff][i]),X,.12+i*.2,Z).rotation.x=Math.PI/2);
  {const beam=new THREE.Mesh(new THREE.CylinderGeometry(.42,.66,2.95,32,1,true),new THREE.MeshBasicMaterial({color:0xfff1c4,transparent:true,opacity:.05,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));beam.position.set(X,2.05,Z);live.add(beam)}
  add(new THREE.TorusGeometry(.5,.035,8,40),glow(0xfff1c4),X,3.55,Z).rotation.x=Math.PI/2;[[-1,0],[1,0]].forEach(([s])=>bx(.015,.25,.015,dark,X+s*.5,3.7,Z));
  pl(.8,.32,T(256,100,(c,w,h)=>{c.fillStyle='#b3121f';c.fillRect(0,0,w,h);c.fillStyle='#ffe9a8';c.font='bold 30px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText('PC OF THE MONTH',w/2,42,w-24);c.fillStyle='#fff';c.font='bold 26px "Sign Mitr",sans-serif';c.fillText('สเปกเด็ด ฿49,900',w/2,80,w-24)}),X,.25,Z-.69,Math.PI);
  Shop.addObst(X,Z,.75)}
 /* 3. behind the counter: lit service board and a tidy tool pegboard on the back wall */
 {const z=4.37;bx(2.2,1.2,.05,0x2b2f36,1.2,2.25,z);pl(2.1,1.1,T(512,264,(c,w,h)=>{c.fillStyle='#14181f';c.fillRect(0,0,w,h);c.fillStyle='#4fd1c5';c.fillRect(0,0,w,46);c.fillStyle='#0b1a1f';c.font='bold 30px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText('บริการของร้าน · SERVICES',w/2,33);
   [['ประกอบคอม · Build','฿500'],['อัปเกรด · Upgrade','฿200'],['ล้างเครื่อง · Clean-up','฿300'],['ลงวินโดวส์ · OS install','฿350'],['ตรวจเช็กฟรี · Check-up','FREE']].forEach(([a,b],i)=>{const y=86+i*38;c.textAlign='left';c.fillStyle='#fff';c.font='bold 24px "Sign Mitr",sans-serif';c.fillText(a,26,y);c.textAlign='right';c.fillStyle='#f5c542';c.fillText(b,w-26,y);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(26,y+10,w-52,2)})}),1.2,2.25,z-.03,Math.PI);
  bx(1.5,1.0,.03,0xd9b98c,3.25,2.0,z);const peg=new THREE.MeshBasicMaterial({map:T(128,86,(c,w,h)=>{c.fillStyle='#d9b98c';c.fillRect(0,0,w,h);c.fillStyle='#8a6a3a';for(let i=6;i<w;i+=12)for(let j=6;j<h;j+=12){c.beginPath();c.arc(i,j,1.6,0,7);c.fill()}})});add(new THREE.PlaneGeometry(1.48,.98),peg,3.25,2.0,z-.02).rotation.y=Math.PI;
  [[2.75,0xe2342b],[2.9,0xf5c542],[3.05,0x2b6cb0],[3.2,0x4ac08a]].forEach(([x,col])=>{bx(.04,.12,.04,col,x,2.32,z-.06);bx(.012,.2,.012,steel,x,2.16,z-.06)});   /* screwdrivers */
  [[3.55,2.25,0x111111],[3.85,2.25,0x2b6cb0],[3.65,1.78,0xe2342b]].forEach(([x,y,col])=>{const r=add(new THREE.TorusGeometry(.11,.025,8,20),mt(col),x,y,z-.07);r.rotation.y=0});   /* cable coils */
  bx(.32,.14,.06,0xf5c542,2.95,1.75,z-.06);bx(.26,.03,.05,0x2b2f36,2.95,1.85,z-.06)}   /* tool box */
 /* 4. hanging banner over the floor: two lines that always fit, warm cozy colours, same on both faces */
 {[-1.6,1.6].forEach(x=>bx(.012,.42,.012,dark,x,3.78,-2.2));const bt=T(1024,200,(c,w,h)=>{c.fillStyle='#fdf3e3';c.fillRect(0,0,w,h);c.fillStyle='#d98c6a';c.fillRect(0,0,w,14);c.fillRect(0,h-14,w,14);
   c.fillStyle='#8fb996';[60,w-60].forEach(x=>{c.beginPath();c.arc(x,h/2,34,0,7);c.fill()});c.fillStyle='#fff';[60,w-60].forEach(x=>{c.fillRect(x-17,h/2-15,34,22);c.fillRect(x-3,h/2+7,6,7);c.fillRect(x-11,h/2+13,22,4)});c.textAlign='center';c.textBaseline='middle';
   const fit=(s,px,maxW,f)=>{do{c.font=`${f} ${px}px Kanit,sans-serif`;px-=2}while(c.measureText(s).width>maxW&&px>12)};
   c.fillStyle='#4a3428';fit('ประกอบคอมในฝันของคุณ',70,w-220,'bold');c.fillText('ประกอบคอมในฝันของคุณ',w/2,h*.42);c.fillStyle='#b0643f';fit('BUILD YOUR DREAM PC',40,w-260,'600');c.fillText('BUILD YOUR DREAM PC',w/2,h*.76)});
  [0,Math.PI].forEach(ry=>{const o=pl(3.2,.62,bt,0,3.3,-2.2+(ry?.006:-.006),ry);o.material.transparent=false})}
 if(Shop.bake)Shop.bake(g)}
function apply(){if(typeof sc=='undefined')return;try{const n1=typeof Shop!='undefined'&&Shop.scene?Shop.scene.children.length:0;shopDecor();shopDecor2();if(n1&&Shop.scene.children.length>n1&&!FX.shop){FX.shop=1;mergeDecor(Shop.scene,Shop.scene.children.slice(n1)).forEach(o=>FX.push(o))}}catch(e){console.warn('shopDecor',e)}sc.traverse(o=>{const m=o.material;if(!o.isMesh||!m||Array.isArray(m)||done.has(m)||m.map||!m.color)return;const k=MAP[m.color.getHex()];if(!k)return;done.add(m);
 m.map=TX[k[0]];m.color.set(0xffffff);m.roughness=k[1];m.metalness=k[2];if(ENV){m.envMap=ENV;m.envMapIntensity=k[3]}m.needsUpdate=true});
 if(ENV){if(typeof panel!='undefined'&&!done.has(panel.material)){done.add(panel.material);panel.material.envMap=ENV;panel.material.envMapIntensity=1.4;panel.material.opacity=.14;panel.material.needsUpdate=true}
  if(typeof pcbM!='undefined'&&pcbM&&!done.has(pcbM.material)){const q=pcbM.material;done.add(q);q.envMap=ENV;q.envMapIntensity=.7;q.roughness=.4;q.metalness=.1;q.needsUpdate=true}}
 try{extras();parts3D();caseDetail();const n0=sc.children.length;room();sc.children.slice(n0).forEach(o=>FX.push(o))}catch(e){console.warn('realism',e)}
 Realism.fx(typeof Settings=='undefined'||Settings.st.fx!==false)}
/* "low" quality preset (fx:false) hides the extra lights + decor added here */
/* assembly sounds: seat (part click-thunk), plug (cable click), spin (fans spin up at boot) */
window.Sfx={noise(d,v,f,q=1,type='bandpass'){if(s.mute)return;try{audio();const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const src=AC.createBufferSource();src.buffer=b;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=v*Settings.gain();src.connect(fl);fl.connect(g);g.connect(AC.destination);src.start()}catch(e){}},
 seat(){this.noise(.07,.5,1700,2);tone(140,.09,'sine',.1);tone(90,.12,'sine',.08,.02)},
 plug(){this.noise(.04,.4,3200,3);tone(520,.04,'square',.03,.03)},
 spin(){if(s.mute)return;try{audio();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(35,t);o.frequency.linearRampToValueAtTime(110,t+1.3);fl.type='lowpass';fl.frequency.value=400;const v=.05*Settings.gain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.6);g.gain.linearRampToValueAtTime(.0001,t+1.8);o.connect(fl);fl.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+1.9);this.noise(1.6,.18,500,.7,'lowpass')}catch(e){}}};
const Realism=window.Realism={items:FX,fx(on){const was=FX.some(o=>o.visible);FX.forEach(o=>{o.visible=on});if(was!==on&&typeof Shop!='undefined'&&Shop.renav)Shop.renav()}};
apply();addEventListener('load',apply);
})();
