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
 /* light greys: the case's own colour tints them */
 caseSteel:T(512,512,(x,w,h)=>{x.fillStyle='#c3c8d1';x.fillRect(0,0,w,h);noise(x,w,h,16000,.09);const g=x.createRadialGradient(w*.5,h*.42,40,w*.5,h*.5,w*.75);g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(1,'rgba(0,0,0,.30)');x.fillStyle=g;x.fillRect(0,0,w,h)}),
 caseFrame:T(256,256,(x,w,h)=>{x.fillStyle='#b4bac4';x.fillRect(0,0,w,h);brushed(x,w,h,.08);bevel(x,w,h,3)}),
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
const GLOW=[0xa3202a,0x1f58b8,0x7f8a9a,0xc98b00,0x1f8a4c,0x6d3fa0];
/* the back of the workshop: slatted walnut wall, steel-and-wood shelves with a light under each, tool wall, sign, lamps, and a bench with drawers instead of a block */
function workshop(){const b=Props.bag(),glow=Props.bag(),P=Props.put,X=THREE.HardBox||THREE.BoxGeometry,box=(q,w,h,d,k,x,y,z,rx=0,rz=0)=>P(q,new X(w,h,d),k,x,y,z,rx,0,rz),wn=['#6b4730','#744e35','#62412b','#7b553b'],bk='#23272e',st='#9aa1ab',wm='#ffd9a0';
 for(let i=0;i<62;i++)box(b,.30,11.2,.16,wn[(i*7)%4],-12.2+i*.40,2.0,-11.86);box(b,25.2,.30,.34,'#4a3020',0,7.72,-11.8);box(b,25.2,.30,.34,'#4a3020',0,-3.55,-11.8);box(glow,24.8,.07,.07,wm,0,7.93,-11.75);
 [-1,1].forEach(s=>{[0,1,2].forEach(r=>{const y=-.2+r*2.3;box(b,9.2,.14,1.5,'#a8744a',s*7,y,-11.1);box(b,9.2,.05,1.5,'#7a5233',s*7,y-.09,-11.1);box(glow,8.8,.05,.07,wm,s*7,y-.14,-11.55)});[-4.6,-1.55,1.55,4.6].forEach(q=>{box(b,.11,7.6,.11,bk,s*7+q,2.6,-11.68);[0,1,2].forEach(r=>box(b,.09,.09,1.2,bk,s*7+q,-.33+r*2.3,-11.15))})});
 /* two lamps over the bench */
 [-6.6,7.4].forEach(x=>{P(b,Props.lathe([[.04,3.6],[.04,.9],[.16,.86],[.20,.62],[.95,.06],[1.0,0],[.94,.03],[.18,.56],[0,.58]],26),'#2f6f5e',x,5.9,-2.6);P(glow,new THREE.SphereGeometry(.24,14,10),'#fff1c9',x,6.12,-2.6)});
 /* bench: two drawer units, a back panel, a foot rail */
 box(b,19.0,.10,9.0,'#5a3a22',0,-3.12,-1);[-1,1].forEach(s=>{const cx=s*6.9;box(b,4.4,3.75,7.6,'#39424e',cx,-5.05,-1.1);box(b,4.5,.16,7.7,'#2a313a',cx,-6.92,-1.1);[0,1,2].forEach(i=>{const h=[.85,1.1,1.35][i],y=[-3.72,-4.78,-6.10][i];box(b,4.1,h,.10,i==1?'#46515f':'#404a57',cx,y,2.74);P(b,new THREE.CylinderGeometry(.045,.045,1.5,10),st,cx,y+h*.26,2.92,0,0,Math.PI/2);[-.68,.68].forEach(e=>box(b,.07,.07,.14,st,cx+e,y+h*.26,2.85))})});
 box(b,9.6,3.0,.14,'#2f3741',0,-4.7,-4.6);box(glow,18.6,.05,.06,wm,0,-3.22,3.38);
 sc.add(Props.mesh(Props.geo(b),{material:Props.matIn}));const g=Props.geo(glow);sc.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true})));
 const tl=Props.tools();tl.scale.setScalar(2.5);tl.position.set(0,3.0,-11.72);sc.add(tl);const ns=Props.neonSign('PC BUILD LAB','#ff9d5c',6.6,1.25);ns.position.set(0,6.15,-11.66);sc.add(ns)}
/* the rest of the room: panelled walls, beams and a warm light under the ceiling, a sofa corner, a repair counter, a cabinet of finished computers, a big window.
   Built in metres (1 m = 5.5 units). Things on one wall share a few meshes, which step aside when the camera looks in from behind that wall */
const DEN={front:[],left:[],right:[],top:[]};
function den(){const X=THREE.HardBox||THREE.BoxGeometry,Cy=THREE.CylinderGeometry,PI=Math.PI,U=5.5,F=-7,R=Props.rbox,La=Props.lathe,V3_=(x,y,z)=>new THREE.Vector3(x,y,z),m4=new THREE.Matrix4(),qt=new THREE.Quaternion(),eu=new THREE.Euler(),cl=new THREE.Color();
 const addM=DEN.addM=new THREE.MeshBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide}),glM=new THREE.MeshBasicMaterial({vertexColors:true}),wain=World.mats.wain=World.mats.wain||new THREE.MeshStandardMaterial({color:0x4f6f68,roughness:.75});
 const S_={};['front','left','right','top'].forEach(k=>S_[k]={p:Props.bag(),g:Props.bag(),a:Props.bag(),w:Props.bag()});
 /* a tool that adds shapes in the thing's own frame: metres, +z towards the room */
 const kit=(b,x,y,z,ry,S=U)=>(geo,k,px=0,py=0,pz=0,rx=0,rY=0,rz=0,sx=1,sy=sx,sz=sx)=>{const q=geo.index?geo.toNonIndexed():geo.clone();m4.compose(V3_(px,py,pz),qt.setFromEuler(eu.set(rx,rY,rz)),V3_(sx,sy,sz));q.applyMatrix4(m4);Props.put(b,q,k,x,y,z,0,ry,0,S)};
 /* a ready coloured prop (plants) laid into a bag */
 const lay=(b,g,x,y,z,ry=0,s=U)=>{const p=g.attributes.position.array,n=g.attributes.normal.array,k=g.attributes.color.array,c=Math.cos(ry),q=Math.sin(ry);for(let i=0;i<p.length;i+=3){b.P.push((p[i]*c+p[i+2]*q)*s+x,p[i+1]*s+y,(-p[i]*q+p[i+2]*c)*s+z);b.N.push(n[i]*c+n[i+2]*q,n[i+1],-n[i]*q+n[i+2]*c);b.C.push(k[i],k[i+1],k[i+2])}};
 /* painted light: a wash that fades down a wall, a soft round pool. Costs nothing compared with a real lamp */
 const glowTri=(b,k,...v)=>v.forEach(([p,f])=>{b.P.push(p.x,p.y,p.z);b.N.push(0,1,0);cl.set(k);b.C.push(cl.r*f,cl.g*f,cl.b*f)});
 const wash=(b,k,w,h,f,x,y,z,ry)=>{const M_=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z),n=8,at=(s,t)=>V3_(s*w/2,-h*t,0).applyMatrix4(M_),e=t=>f*(1-t)*(1-t);for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n;glowTri(b,k,[at(-1,a),e(a)],[at(1,a),e(a)],[at(1,c),e(c)],[at(-1,a),e(a)],[at(1,c),e(c)],[at(-1,c),e(c)])}};
 const pool=(b,k,rx,ry_,f,x,y,z,flat,turn=0)=>{const M_=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(flat?-PI/2:0,turn,0,'YXZ')).setPosition(x,y,z),n=28,at=(r,i)=>V3_(Math.cos(i/n*2*PI)*r*rx,Math.sin(i/n*2*PI)*r*ry_,0).applyMatrix4(M_),e=r=>f*(1-r*r)*(1-r*r);for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=j/5,c=(j+1)/5;glowTri(b,k,[at(a,i),e(a)],[at(c,i),e(c)],[at(c,i+1),e(c)]);if(j)glowTri(b,k,[at(a,i),e(a)],[at(c,i+1),e(c)],[at(a,i+1),e(a)])}};
 const wm='#ffc98a',wd='#a8744a',wd2='#6b4a2e',sl='#39424e',sl2='#46515f',bk='#23272e',st='#9aa1ab',br='#b98d4a',oat='#e2d3b6',teal='#3f7f7a',rust='#cf6f45';
 /* ---- walls: painted panelling with a rail, a warm strip under the ceiling, wall lamps ---- */
 [['left',-21.95,0,PI/2,40,4],['right',21.95,4,-PI/2,32,4],['front',0,19.95,PI,44,0]].forEach(([k,x,z,ry,len])=>{const s=S_[k],W_=kit(s.w,x,0,k=='right'?0:z,ry,1),n=Math.round(40/2.86),L_=k=='front'?44:40,z0=k=='front'?0:-4*(k=='left'?1:-1);
  W_(new X(L_,3.5,.08),'#ffffff',z0,-5.2,.04);W_(new X(L_,.20,.34),'#ffffff',z0,-3.42,.17);W_(new X(L_,.10,.20),'#ffffff',z0,-3.60,.10);for(let i=0;i<Math.round(L_/2.86);i++){const c=z0-L_/2+(i+.5)*L_/Math.round(L_/2.86),w=L_/Math.round(L_/2.86)-.62;[[0,-3.98,w,.09],[0,-6.02,w,.09]].forEach(([a,y,q,h])=>W_(new X(q,h,.10),'#f4f4f4',c+a,y,.10));[-1,1].forEach(e=>W_(new X(.09,2.13,.10),'#f4f4f4',c+e*w/2,-5.0,.10))}
  const G_=kit(s.g,x,0,k=='right'?0:z,ry,1);kit(s.p,x,0,k=='right'?0:z,ry,1)(new X(L_,.26,.42),wd2,z0,8.98,.21);G_(new X(L_,.07,.08),wm,z0,9.17,.32);
  const c=Math.cos(ry),q=Math.sin(ry);wash(s.a,wm,L_,5.2,.42,x+q*.05+c*z0,9.1,(k=='right'?0:z)+c*.05-q*z0,ry)});
 [[-15.8,-12.4],[12.7,22]].forEach(([a,c])=>{const s=S_.top,W_=kit(s.w,(a+c)/2,0,-11.95,0,1),L_=c-a;W_(new X(L_,3.5,.08),'#ffffff',0,-5.2,.04);W_(new X(L_,.20,.34),'#ffffff',0,-3.42,.17);const m=Math.max(1,Math.round(L_/2.9));for(let i=0;i<m;i++){const e=-L_/2+(i+.5)*L_/m,w=L_/m-.62;[-3.98,-6.02].forEach(y=>W_(new X(w,.09,.10),'#f4f4f4',e,y,.10));[-1,1].forEach(o=>W_(new X(.09,2.13,.10),'#f4f4f4',e+o*w/2,-5.0,.10))}});
 [-17.6,-8.8,0,8.8,17.6].forEach(x=>Props.put(S_.top.p,new X(.62,.72,32),wd2,x,9.10,4));Props.put(S_.top.p,new X(44,.5,.5),'#5c3f27',0,8.7,9);
 const sconce=(k,x,z,ry,y=4.4)=>{const s=S_[k],K=kit(s.p,x,y,z,ry,1),G=kit(s.g,x,y,z,ry,1),c=Math.cos(ry),q=Math.sin(ry);K(La([[0,-.05],[.26,-.05],[.26,.05],[0,.05]],18),br,0,0,.06,PI/2);K(new X(.10,.10,.42),br,0,0,.26);K(new Cy(.22,.22,1.0,18,1,true),br,0,0,.5);G(new THREE.CircleGeometry(.20,16).rotateX(-PI/2),'#fff0cf',0,.46,.5);G(new THREE.CircleGeometry(.20,16).rotateX(PI/2),'#fff0cf',0,-.46,.5);[1,-1].forEach(e=>pool(s.a,wm,1.5,2.7,.62,x+q*.07,y+e*1.35,z+c*.07,0,ry))};
 sconce('left',-21.95,15.4,PI/2);sconce('left',-21.95,2.6,PI/2);sconce('right',21.95,-6.4,-PI/2);sconce('right',21.95,10.9,-PI/2);sconce('front',-18.2,19.95,PI);sconce('front',18.2,19.95,PI);   /* clear of the curtains and posters */
 /* ---- sofa corner ---- */
 {const s=S_.left,K=kit(s.p,-19.25,F,10,PI/2),c2='#cdbb98';K(R(2.04,.20,.84,.05),c2,0,.21,0);K(R(2.04,.56,.14,.05),c2,0,.50,-.36);[-.9,.9].forEach(x=>[-.34,.34].forEach(z=>K(new Cy(.024,.016,.11,8),wd2,x,.055,z)));[-1,0,1].forEach(i=>{K(R(.605,.17,.66,.055),oat,i*.608,.385,.06);K(R(.600,.44,.20,.075),oat,i*.608,.655,-.235,-.20)});[-1,1].forEach(e=>K(R(.18,.50,.88,.07),c2,e*.985,.37,0));
  K(R(.38,.38,.13,.055),rust,-.66,.66,-.07,-.32,.30,.08);K(R(.34,.34,.12,.05),teal,-.38,.63,.02,-.38,-.15,-.12);K(R(.38,.38,.13,.055),teal,.66,.66,-.07,-.32,-.30,-.06);
  for(let i=0;i<5;i++)K(new X(.052,.012,.56),i%2?'#f3ead7':'#7d95a8',.93+i*.026-.0,.628,.02);
  /* low round table: mug, game pad, magazines, plant */const T_=kit(s.p,-13.9,F,10.4,.3);T_(La([[0,.355],[.45,.355],[.475,.375],[.475,.395],[.45,.41],[0,.41]],34),wd);T_(new THREE.TorusGeometry(.33,.012,8,30).rotateX(PI/2),bk,0,.13,0);[0,1,2].forEach(i=>{const a=i*2.094;T_(new Cy(.017,.013,.37,8),bk,Math.cos(a)*.34,.18,Math.sin(a)*.34,Math.sin(a)*.10,0,-Math.cos(a)*.10)});
  [['#d8574a',.02,0],['#f3ead7',.038,.25],['#2f6fc4',.056,-.15]].forEach(([k,y,r])=>T_(new X(.24,.016,.17),k,-.20,.41+y-.01,.10,0,r));T_(La([[0,.005],[.038,.005],[.042,.09],[.037,.09],[.034,.015],[0,.015]],18),rust,.12,.41,.22);T_(new THREE.TorusGeometry(.024,.006,6,14),rust,.17,.455,.22);T_(new THREE.CircleGeometry(.035,16).rotateX(-PI/2),'#4a2c18',.12,.488,.22);
  T_(R(.13,.035,.07,.016),'#2b303a',.20,.43,-.08,0,.4);[-1,1].forEach(e=>{T_(new THREE.SphereGeometry(.032,12,8),'#2b303a',.20+e*.062,.425,-.055-e*.026,0,0,0,1,.75,1.7);T_(new Cy(.010,.010,.014,10),'#5b6472',.20+e*.03,.453,-.07-e*.012)});T_(new THREE.SphereGeometry(.007,8,6),'#ff5d6c',.235,.450,-.115);
  lay(s.p,Props.plantGeo('ball','stone',1),-14.7,F+.41*U,9.1,0,2.1);
  /* arc lamp over the end of the sofa */const A=kit(s.p,-20.2,F,17.0,PI/2);A(La([[0,0],[.17,0],[.17,.025],[.15,.035],[0,.035]],24),bk);A(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,.03,0],[0,.9,0],[.02,1.5,.02],[.18,1.86,.10],[.45,1.93,.22],[.62,1.80,.30]].map(p=>V3_(...p))),30,.012,8),br);A(La([[.035,.15],[.06,.145],[.19,.02],[.20,0],[.19,.004],[.05,.13],[0,.135]],26),teal,.62,1.66,.30);kit(s.g,-20.2,F,17.0,PI/2)(new THREE.SphereGeometry(.055,14,10),'#fff1c9',.62,1.70,.30);
  pool(s.a,wm,6.2,6.2,.55,-18.2,F+.09,13.4,1);pool(s.a,wm,3.4,3.4,.35,-18.0,F+2.6,13.0,1);
  /* bean bag */const Bg=kit(s.p,-12.2,F,15.3,-2.5,4.5),g=La([[0,.0],[.36,.0],[.49,.06],[.54,.19],[.49,.36],[.37,.52],[.21,.66],[.09,.74],[.06,.80],[0,.81]],36),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),d=Math.max(0,z)*Math.max(0,y-.15);q.setXYZ(i,x*(1+.10*d),y-d*.85,z-(y>.3?.12*(y-.3):0)+.03*Math.sin(Math.atan2(z,x)*6)*y)}g.computeVertexNormals();Bg(g,teal);for(let i=0;i<6;i++){const a=i*PI/3+.26;Bg(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([.10,.2,.35,.5,.64].map((y,j)=>{const r=[.515,.542,.497,.392,.235][j],z=Math.sin(a)*r,d=Math.max(0,z)*Math.max(0,y-.15);return V3_(Math.cos(a)*r*(1+.10*d),y-d*.85,z-(y>.3?.12*(y-.3):0))})),12,.0055,5),'#2f625e')}
  }
 /* two stools: padded seat on a brass ring, tapered legs */
 [[-6.5,7,'#cf6f45'],[16.4,1.6,'#3f7f7a']].forEach(([x,z,k],i)=>{const K=kit(S_[i?'right':'left'].p,x,F,z,i);K(La([[0,.455],[.155,.455],[.175,.475],[.178,.505],[.155,.535],[0,.545]],28),k);K(new THREE.TorusGeometry(.168,.010,8,30).rotateX(PI/2),br,0,.458,0);K(new Cy(.012,.012,.03,10),'#2b231d',0,.547,0);[0,1,2,3].forEach(j=>{const a=j*PI/2+.785;K(new Cy(.013,.010,.475,8),bk,Math.cos(a)*.155,.232,Math.sin(a)*.155,Math.sin(a)*.16,0,-Math.cos(a)*.16)});K(new THREE.TorusGeometry(.172,.007,8,30).rotateX(PI/2),br,0,.16,0)});
 /* ---- a computer standing open towards the viewer, glass side and all ---- */
 const tower=(K,G,x,y,z,white,hues,s=1)=>{const c=white?'#e8ebef':'#2a2f38',w=.42*s,h=.45*s,d=.20*s;K(new X(w,h,.012*s),white?'#cfd5dd':'#1b1f26',x,y+h/2,z-d/2);[[0,h-.008*s,w,.016*s],[0,.008*s,w,.016*s]].forEach(([a,b_,q,e])=>K(new X(q,e,d),c,x+a,y+b_,z));[-1,1].forEach(e=>K(new X(.014*s,h,d),c,x+e*(w/2-.007*s),y+h/2,z));K(new X(.23*s,.24*s,.008*s),'#24473a',x-.05*s,y+.285*s,z-d/2+.012*s);K(new X(.09*s,.10*s,.09*s),'#c3cad4',x-.07*s,y+.32*s,z-.04*s);[0,1].forEach(i=>K(new X(.010*s,.12*s,.03*s),hues[i],x+.03*s+i*.02*s,y+.32*s,z-.07*s));K(new X(.27*s,.05*s,.10*s),'#3a404b',x-.05*s,y+.185*s,z-.02*s);G(new X(.16*s,.006*s,.004*s),hues[1],x-.05*s,y+.185*s,z+.032*s);K(new X(w-.03*s,.085*s,d-.03*s),'#15181d',x,y+.06*s,z);
  [.13,.245,.36].forEach((a,i)=>{G(new THREE.TorusGeometry(.046*s,.006*s,6,20),hues[i%hues.length],x+.142*s,y+a*s+.02*s,z+.02*s);K(new THREE.CircleGeometry(.042*s,16),'#10131a',x+.142*s,y+a*s+.02*s,z+.012*s)});[-.16,.16].forEach(e=>K(new X(.04*s,.016*s,d*.9),'#11141a',x+e*s,y-.008*s,z))};
 /* ---- repair counter on the right ---- */
 {const s=S_.right,K=kit(s.p,20.15,F,2.2,-PI/2),G=kit(s.g,20.15,F,2.2,-PI/2),t=.768;K(new X(2.62,.045,.66),wd,0,.745,0);[-1,1].forEach(e=>{K(new X(.86,.66,.58),sl,e*.86,.385,-.02);K(new X(.86,.06,.52),'#2a313a',e*.86,.03,-.03);[-1,1].forEach(o=>{K(new X(.405,.58,.02),sl2,e*.86+o*.212,.39,.278);K(new Cy(.007,.007,.16,8),st,e*.86+o*.045,.50,.30)})});K(new X(.88,.62,.02),'#2f3741',0,.42,-.28);G(new X(2.56,.008,.010),wm,0,.715,.318);
  tower(K,G,-.92,t+.016,-.06,1,['#ff7ac6','#5bd6ff','#8b7cff']);
  /* soldering station: box, coil stand, iron */K(R(.15,.11,.13,.014),'#2f6fc4',-.50,t+.055,-.08);G(new X(.06,.026,.003),'#ffb25a',-.52,t+.075,-.012);K(new Cy(.011,.011,.012,12),'#e8eaee',-.46,t+.045,-.012,PI/2);for(let i=0;i<7;i++)K(new THREE.TorusGeometry(.022-.0012*i,.0035,5,14),st,-.40,t+.055+i*.007,.02+i*.011,-.55);K(new Cy(.011,.008,.11,10),'#d8574a',-.40,t+.125,.125,1.0);K(new X(.12,.008,.09),bk,-.40,t+.004,.05);
  /* screen with keyboard */K(R(.17,.012,.13,.005),bk,.10,t+.006,-.12);K(new X(.035,.13,.02),bk,.10,t+.07,-.15);K(R(.58,.35,.028,.010),'#15181d',.10,t+.29,-.13);K(R(.36,.018,.13,.006),'#e8ebef',.10,t+.012,.14);for(let r=0;r<4;r++)for(let i=0;i<11;i++)K(new X(.024,.006,.020),r==3&&i==5?'#cfd5dd':'#5b6472',.10-.155+i*.031,t+.024,.095+r*.029);K(R(.055,.022,.09,.010),'#e8ebef',.36,t+.014,.14);
  /* drawers for small parts */K(new X(.48,.40,.17),'#2f3741',.88,t+.20,-.18);for(let r=0;r<5;r++)for(let i=0;i<4;i++){const x=.88-.171+i*.114,y=t+.05+r*.074;K(new X(.104,.064,.02),['#e6a23c','#3d8fd1','#5bae6a','#d9604c','#8a94a3'][(r*3+i)%5],x,y,-.088);K(new X(.045,.010,.012),'#f3f4f6',x,y+.004,-.074)}
  K(La([[0,0],[.05,0],[.055,.12],[.05,.12],[.045,.01],[0,.01]],16),teal,.56,t,.05);[['#e8a92e',.01,.02],['#d8433b',-.015,-.01],['#2f6fc4',.0,.02]].forEach(([k,a,b_],i)=>K(new Cy(.006,.006,.17,7),k,.56+a,t+.10,.05+b_,.12*(i-1),0,.10*(1-i)));
  /* shelf above with a light under it */K(new X(2.5,.032,.27),wd,0,1.50,-.165);[-1.1,0,1.1].forEach(x=>{K(new X(.022,.20,.022),bk,x,1.39,-.285);K(new X(.022,.022,.24),bk,x,1.475,-.17)});G(new X(2.42,.008,.012),wm,0,1.478,-.06);wash(s.a,wm,13.4,4.4,.62,21.86,F+1.47*U,2.2,-PI/2);pool(s.a,wm,7.2,1.9,.40,20.2,F+t*U+.05,2.2,1,PI/2);
  K(R(.40,.17,.18,.02),'#c23b33',-.98,1.60,-.16);K(new X(.40,.014,.185),'#e8ebef',-.98,1.622,-.16);K(new THREE.TorusGeometry(.055,.009,6,16,PI),st,-.98,1.685,-.16);
  [['#2f6fc4',-.62,.20],['#8b5fbf',-.41,.16],['#2f8f6d',-.215,.18]].forEach(([k,x,h])=>{K(new X(.17,h,.17),k,x,1.516+h/2,-.16);K(new X(.12,h*.32,.004),'#f3ead7',x,1.516+h*.60,-.073);K(new X(.09,.012,.004),'#f3ead7',x,1.516+h*.22,-.073)});
  lay(s.p,Props.plantGeo('bush','clay',2),20.9,F+1.516*U,3.0,0,2.0);K(La([[0,0],[.045,0],[.045,.02],[.014,.035],[.012,.07],[.05,.10],[.062,.17],[.055,.17],[0,.12]],18),'#e8b93a',.42,1.516,-.16);[-1,1].forEach(e=>K(new THREE.TorusGeometry(.028,.006,6,12,PI),'#e8b93a',.42+e*.062,1.516+.135,-.16,0,0,e>0?-PI/2:PI/2));
  ['#d8574a','#2f6fc4','#e8b93a','#3b9a5a','#f3ead7','#8b5fbf','#cf6f45','#37485a'].forEach((k,i)=>K(new X(.030,.20+.03*Math.sin(i*2.3),.15),k,.70+i*.036,1.516+.10+.015*Math.sin(i*2.3),-.17,0,0,i==7?-.14:0));K(R(.20,.035,.13,.010),'#2b303a',1.12,1.535,-.15);[-.07,0,.07].forEach(x=>K(new Cy(.005,.006,.15,7),'#2b303a',1.12+x,1.62,-.20,.08,0,x*1.5));G(new X(.10,.006,.003),'#5bffa8',1.12,1.533,-.084);
  /* the test screen */const c=T(512,300,(x,w,h)=>{const q=x.createLinearGradient(0,0,w,h);q.addColorStop(0,'#14324a');q.addColorStop(1,'#1c5a5e');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='#eafff6';x.font='700 34px "Sign Mitr",sans-serif';x.fillText('ตรวจเครื่องลูกค้า',28,52,w-56);x.font='500 22px "Sign Mitr",sans-serif';[['CPU',.92,'#7ee0a8'],['RAM',.76,'#7ecbff'],['SSD',.58,'#ffd98a'],['GPU',.34,'#ff9fb8']].forEach(([a,v,k],i)=>{const y=96+i*46;x.fillStyle='#d5efe9';x.fillText(a,28,y+8);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(104,y-10,340,20);x.fillStyle=k;x.fillRect(104,y-10,340*v,20)});x.fillStyle='#7ee0a8';x.fillText('● กำลังทดสอบ · testing',28,282)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.55*U,.32*U),new THREE.MeshBasicMaterial({map:c}));m.position.set(20.15+.115*U,F+(t+.29)*U,2.2+.10*U);m.rotation.y=-PI/2;m.position.x=20.15-(-.13+.016)*U;sc.add(m);DEN.right.push(m)}
 /* ---- finished computers, waiting to be collected ---- */
 {const s=S_.right,K=kit(s.p,20.75,F,15.6,-PI/2),G=kit(s.g,20.75,F,15.6,-PI/2);K(new X(1.16,.10,.44),'#2a313a',0,.05,0);K(new X(1.16,2.0,.02),'#4a3425',0,1.05,-.21);K(new X(1.20,.05,.46),wd2,0,2.06,0);[-1,1].forEach(e=>[-1,1].forEach(z=>K(new X(.030,1.96,.030),bk,e*.565,1.07,z*.205)));[.11,.75,1.39].forEach((y,r)=>{K(new X(1.13,.028,.42),wd,0,y,0);G(new X(1.05,.008,.012),wm,0,y+.612,.15);[-1,1].forEach((e,i)=>tower(K,G,e*.27,y+.032,-.01,(r+i)%2,[['#ff6f91','#ffc75f','#f9f871'],['#5bd6ff','#8b7cff','#ff7ac6'],['#7cffb2','#5bd6ff','#7cffb2'],['#ffa94d','#ff6f61','#ffd36e'],['#b18cff','#ff7ac6','#5bd6ff'],['#5bffa8','#c8ff5b','#5bd6ff']][r*2+i],1.0));wash(s.a,wm,6.0,3.2,.45,21.72,F+(y+.61)*U,15.6,-PI/2)});pool(s.a,wm,4.6,3.6,.35,18.2,F+.09,15.6,1)}
 /* ---- the window: city outside (day and night), curtains, a cushioned bench below with plants, parcels in the corner ---- */
 {const s=S_.front,K=kit(s.p,0,F,19.9,PI),w=3.5,h=1.62,y0=.86,yc=y0+h/2;[-1,1].forEach(e=>{K(new X(.07,h+.10,.13),bk,e*w/2,yc,.03);K(new X(w+.07,.07,.13),bk,0,yc+e*h/2,.03)});for(let i=1;i<6;i++)K(new X(.030,h,.05),bk,-w/2+i*w/6,yc,.03);[.34,.67].forEach(t=>K(new X(w,.030,.05),bk,0,y0+h*t,.03));K(new X(w+.06,.04,.30),wd,0,y0-.045,.13);
  /* curtains: soft folds hung from rings, gathered to the outer side by a band, down to just above the floor, beside the bench and the sill */
  const rod=y0+h+.16,top=rod-.035,len=top-.03,tie=.60,cw=.60;K(new Cy(.014,.014,w+1.44,10).rotateZ(PI/2),br,0,rod,.13);
  [-1,1].forEach(e=>{const out=e*(w/2+.05+cw);K(new THREE.SphereGeometry(.03,12,8),br,e*(w/2+.74),rod,.13);
   const c=new THREE.PlaneGeometry(cw,len,63,18),p=c.attributes.position,k=new Float32Array(p.count*3);
   for(let i=0;i<p.count;i++){const u=p.getX(i)/cw+.5,t=.5-p.getY(i)/len,d=(t-tie)/(t<tie?.30:.13),q=1-.56/(1+d*d*d*d)-(t>tie?.10*Math.min(1,(t-tie)/.2):0),v=e>0?1-u:u,f=Math.cos(v*7*2*PI);   /* v = 0 at the outer edge */
    p.setX(i,out-e*v*cw*q);p.setY(i,top-t*len);p.setZ(i,.13+f*(.026+.010*t));k.fill(.80+.20*(f*.5+.5),i*3,i*3+3)}
   c.setAttribute('shade',new THREE.BufferAttribute(k,3));c.computeVertexNormals();const a=s.p.C.length;K(c,'#dccbab');const g=c.toNonIndexed().attributes.shade.array;for(let i=0;i<g.length;i++)s.p.C[a+i]*=g[i];
   for(let i=0;i<8;i++)K(new THREE.TorusGeometry(.021,.0035,5,12).rotateY(PI/2),br,out-e*i/7*cw*.99,rod-.012,.13);
   const hw=cw*.44/2,cx=out-e*hw,ty=top-tie*len;K(new THREE.TorusGeometry(1,.10,8,30).rotateX(PI/2),rust,cx,ty,.13,0,0,0,hw+.012,.20,.052);K(La([[0,0],[.018,0],[.018,.03],[.030,.045],[0,.05]],14),br,out+e*.012,ty,.05,PI/2)});
  K(new X(w+.04,.42,.58),sl,0,.21,.31);for(let i=0;i<5;i++){const x=-w/2+(i+.5)*w/5;K(new X(w/5-.03,.36,.02),sl2,x,.22,.605);K(new Cy(.007,.007,.14,8).rotateZ(PI/2),st,x,.345,.625)}K(R(w+.02,.09,.58,.035),oat,0,.465,.31);
  [[-1.48,rust,.12],[-1.07,'#f3ead7',-.10],[1.44,teal,-.12],[.55,'#7d95a8',.12]].forEach(([x,k,r])=>K(R(.36,.36,.13,.055),k,x,.675,.44,-.26,r,r*.4));   /* they lean on the front edge of the sill */
  [['snake','stone',0,-9.0],['bloom','clay',1,8.6],['bamboo','dark',0,3.4]].forEach(([k,q,v,x])=>lay(s.p,Props.plantGeo(k,q,v),x,F+(y0-.025)*U,18.87,1,2.3));lay(s.p,Props.plantGeo('snake','stone',1),-17.0,F,18.3,2,5.6);
  /* parcels */[[14.9,18.3,.42,.34,.40,.1],[17.5,18.4,.46,.40,.40,-.06],[15.0,18.25,.36,.28,.34,-.15,.34],[17.6,18.35,.34,.24,.30,.2,.40]].forEach(([x,z,a,b_,c,r,y=0],i)=>{const B_=kit(s.p,x,F+y*U,z,PI+r);B_(new X(a,b_,c),['#b98a58','#c4965f','#ad7f4f','#c09059'][i],0,b_/2,0);B_(new X(.055,b_+.004,c+.004),'#e3c48f',0,b_/2,0);B_(new X(.13,.09,.004),'#f8f5ec',a*.24,b_*.62,c/2+.002);B_(new X(.09,.008,.003),bk,a*.24,b_*.66,c/2+.005);B_(new X(.07,.008,.003),bk,a*.24,b_*.58,c/2+.005)});
  /* the view: the same skyline by day and by night */const sky=n=>T(1024,474,(x,w,h)=>{const G=x.createLinearGradient(0,0,0,h);(n?['#0c1636','#24346b','#6b5a8f']:['#7fc0ee','#bfe2f5','#fbeed2']).forEach((k,i)=>G.addColorStop(i/2,k));x.fillStyle=G;x.fillRect(0,0,w,h);let q=5;const r=()=>(q=(q*16807)%2147483647)/2147483647;if(n){for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${.3+r()*.6})`;x.fillRect(r()*w,r()*h*.55,2,2)}x.fillStyle='#fff4d0';x.beginPath();x.arc(w*.78,h*.2,30,0,7);x.fill();x.fillStyle='#152149';x.beginPath();x.arc(w*.79+10,h*.2-7,26,0,7);x.fill()}else{x.fillStyle='rgba(255,255,255,.85)';[[.2,.22,1],[.62,.15,.8],[.86,.3,1.1]].forEach(([a,b_,z])=>[[-40,6,24],[-12,-8,32],[22,0,28],[48,8,20]].forEach(([i,j,k])=>{x.beginPath();x.arc(a*w+i*z,b_*h+j*z,k*z,0,7);x.fill()}))}
   [[n?'#2c3a70':'#a9c6da',.50,46,.34],[n?'#1d2852':'#7fa5bf',.36,58,.30],[n?'#141c3b':'#5f7f97',.18,72,.26]].forEach(([k,b_,bw,v],L_)=>{let X_=-r()*40;while(X_<w){const W_=bw*(.7+r()*.9),H_=h*(b_+r()*v);x.fillStyle=k;x.fillRect(X_,h-H_,W_,H_);if(r()<.35)x.fillRect(X_+W_/2-2,h-H_-26,4,26);for(let j=h-H_+12;j<h-6;j+=15)for(let i=X_+7;i<X_+W_-8;i+=13){const on=r()<(n?.46:.0);x.fillStyle=on?['#ffd98a','#ffc06a','#fff0c4'][(r()*3)|0]:n?'rgba(255,255,255,.05)':'rgba(255,255,255,.22)';x.fillRect(i,j,6,8)}X_+=W_+r()*10}})});
  const view=[0,1].map(n=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w*U,h*U),new THREE.MeshBasicMaterial({map:sky(n),transparent:!!n,toneMapped:false}));m.position.set(0,F+yc*U,19.93-n*.02);m.rotation.y=PI;m.renderOrder=n;sc.add(m);DEN.front.push(m);return m});DEN.night=view[1].material;DEN.day=view[0]}
 for(const k in S_){const s=S_[k],L_=DEN[k],ad=(b,m,sh)=>{if(!b.P.length)return;const o=new THREE.Mesh(Props.geo(b),m);o.userData.live=1;o.receiveShadow=!!sh;sc.add(o);L_.push(o)};ad(s.p,Props.matIn,1);wain.vertexColors=true;ad(s.w,wain,1);ad(s.g,glM);ad(s.a,addM);L_[L_.length-1].renderOrder=3}}
/* every frame of the workshop: hide what stands between a camera outside and the room, follow the clock in the window, evening glow */
DEN.tick=()=>{const c=cam.position,on=(k,v)=>DEN[k].forEach(o=>o.visible=v);on('front',c.z<19.4);on('left',c.x>-21.6);on('right',c.x<21.6);on('top',c.y<8.9);if(!DEN.addM)return;const h=s.clock==null?12:s.clock,n=Math.max(0,Math.min(1,h<12?(6.6-h)/1.2:(h-17.6)/1.4));DEN.night.opacity=n;DEN.addM.color.setScalar(s.dim?1:.42)};window.Den=DEN;
function room(){if(typeof sc=='undefined'||typeof Props=='undefined'||sc.userData.rlRoom)return;sc.userData.rlRoom=1;
 const L=(c,i,d,x,y,z)=>{const p=new THREE.PointLight(c,i,d,2);p.position.set(x,y,z);sc.add(p)};
 L(0xffdcae,.30,34,0,6.5,3);L(0xeaf2ff,1.5,8,1.0,1.2,4.8);   /* warm lamps over the bench, a soft light into the open case */
 workshop();den();
 [[0,-6.7,-11.95,44,0],[-21.95,-6.7,0,40,Math.PI/2],[21.95,-6.7,0,40,-Math.PI/2]].forEach(([x,y,z,w,ry])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,.6,.12),M(0x2a1d14,0,{roughness:.6,metalness:0}));b.position.set(x,y,z);b.rotation.y=ry;sc.add(b)});   /* baseboards */
 const em=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);sc.add(m);return m};
 /* desk lamp + mug + plant */
 /* real 3D props: tool pegboard, stool, crates, tall plant */
 [[-15,-9.5,0],[-13.1,-9.5,.15],[-14,-9.5,1.6,.9]].forEach(([x,z,ry,up],i)=>{const sz=i==2?1.5:1.8,c=new THREE.Mesh(new THREE.BoxGeometry(sz,sz*.8,sz),M(0xa57c4a,0,{roughness:.85,metalness:0}));c.position.set(x,-7+sz*.4+(up?1.4:0),z);c.rotation.y=ry;c.castShadow=true;sc.add(c);
  const band=new THREE.Mesh(new THREE.BoxGeometry(sz+.03,.14,sz+.03),M(0x5a3a22,0,{roughness:.9,metalness:0}));band.position.copy(c.position);band.rotation.y=ry;sc.add(band)});   /* crates */
 /* ---- wall decor so the long side walls aren't empty: posters, clock, shelves, arcade cabinet, bookcase, bean bag, fridge, whiteboard ---- */
 {const bx=(g,w,h,d,c,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,0,Object.assign({roughness:.7,metalness:0},o)));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  const wall=(x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;sc.add(g);return g};   /* local +z = out of the wall */
  const poster=(g,x,y,w,h,draw)=>{bx(g,w+.35,h+.35,.14,0x2a1d14,x,y,.07);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:T(256,Math.round(256*h/w),draw),roughness:.55}));p.position.set(x,y,.15);g.add(p)};
  const FNT='bold 22px "Sign Mitr",sans-serif';
  const LW=wall(-21.9,0,0,Math.PI/2),RW=wall(21.9,0,0,-Math.PI/2),FW=wall(0,0,19.9,Math.PI);DEN.front.push(FW);   /* local x runs along the wall (left wall: +x = +z world... mirrored on right) */
  poster(FW,15.15,2.2,3.2,4.2,(c,w,h)=>{c.fillStyle='#0f3868';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.18)';for(let i=0;i<w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}for(let j=0;j<h;j+=16){c.beginPath();c.moveTo(0,j);c.lineTo(w,j);c.stroke()}
   c.strokeStyle='#cfe8ff';c.lineWidth=2;c.strokeRect(40,70,176,150);c.strokeRect(60,90,50,50);c.strokeRect(130,90,70,24);[0,1,2,3].forEach(i=>c.strokeRect(130+i*18,126,10,70));c.beginPath();c.arc(85,185,22,0,7);c.stroke();c.fillStyle='#cfe8ff';c.font=FNT;c.textAlign='center';c.fillText('MOTHERBOARD',w/2,40);c.font='14px "Sign Mitr",sans-serif';c.fillText('ANATOMY · REV.A',w/2,h-24)});
  poster(LW,-11.2,1.7,3.2,4.2,(c,w,h)=>{c.fillStyle='#0a0a12';c.fillRect(0,0,w,h);const sp=['..x.....x..','...x...x...','..xxxxxxx..','.xx.xxx.xx.','xxxxxxxxxxx','x.xxxxxxx.x','x.x.....x.x','...xx.xx...'];c.fillStyle='#39ff88';sp.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch=='x')c.fillRect(46+i*15,70+j*15,13,13)}));c.fillStyle='#fff';c.font='bold 26px monospace';c.textAlign='center';c.fillText('INSERT COIN',w/2,h-60);c.fillStyle='#ffd319';c.font='16px monospace';c.fillText('1 PLAYER READY',w/2,h-34)});
  poster(LW,-6.8,1.7,3.2,4.2,(c,w,h)=>{c.fillStyle='#f2e3c4';c.fillRect(0,0,w,h);c.fillStyle='#e5484d';c.fillRect(0,h*.58,w,h*.42);c.fillStyle='#14181f';c.font='bold 52px "Sign Mitr",sans-serif';c.textAlign='center';['BUILD','BENCH','BOOT'].forEach((t,i)=>c.fillText(t,w/2,70+i*58));c.fillStyle='#fff';c.font='15px "Sign Mitr",sans-serif';c.fillText('PC BUILD LAB · EST. 2026',w/2,h-26)});
  /* arcade cabinet */
  {const g=wall(-20.7,-7,-1,Math.PI/2);bx(g,2.4,5.4,2,0x2c1b4a,0,2.7,1);bx(g,2.4,1.1,2.1,0x161022,0,5.1,1.02);bx(g,2.0,.12,1.2,0x24153f,0,2.45,1.7).rotation.x=-.25;
   const scrn=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.5),new THREE.MeshBasicMaterial({map:T(160,128,(c,w,h)=>{c.fillStyle='#050816';c.fillRect(0,0,w,h);c.fillStyle='#ffd319';for(let i=0;i<7;i++)c.fillRect(20+i*20,20+(i%2)*8,12,10);c.fillStyle='#39ff88';c.fillRect(w/2-8,h-26,16,12);c.fillStyle='#fff';c.font='bold 14px monospace';c.textAlign='center';c.fillText('HI-SCORE 99999',w/2,h-6)})}));scrn.position.set(0,3.4,2.02);g.add(scrn);
   const mq=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.8),new THREE.MeshBasicMaterial({map:T(256,96,(c,w,h)=>{c.fillStyle='#e5484d';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 46px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PC ARCADE',w/2,h/2,232)})}));mq.position.set(0,5.1,2.08);g.add(mq);
   bx(g,.09,.4,.09,0xdddddd,-.5,2.7,1.8);const ball=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),M(0xe5484d,0));ball.position.set(-.5,2.95,1.8);g.add(ball);[.2,.55].forEach((x,i)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.06,12),M(i?0x2a6fdb:0xf5b942,0));b.position.set(x,2.55,1.82);g.add(b)})}
  /* bookcase */
  {const g=wall(-21.3,-7,-6.3,Math.PI/2),bc=[0xe5484d,0x2a6fdb,0xf5b942,0x2f9e4f,0x8b5cf6,0xf472b6,0xeeeeee];bx(g,5,6.6,.2,0x6b4a2b,0,3.3,.1);[-2.43,2.43].forEach(x=>bx(g,.14,6.6,1.2,0x6b4a2b,x,3.3,.6));   /* open front, so the books show */
   [0,1,2,3].forEach(r=>{const y=.5+r*1.6;bx(g,4.7,.1,1.1,0x7a5632,0,y,.62);let x=-2.2;for(let i=0;i<14&&x<2.1;i++){const w=.14+Math.random()*.14,h=.8+Math.random()*.5;bx(g,w,h,.7,bc[(Math.random()*bc.length)|0],x+w/2,y+.05+h/2,.6);x+=w+.03}});
   bx(g,4.9,.1,1.2,0x7a5632,0,6.6,.6)}
  /* right wall: whiteboard + two small posters */
  {bx(RW,7,3.6,.12,0x9aa0a8,-1.4,5.0,.06);const wb=new THREE.Mesh(new THREE.PlaneGeometry(6.6,3.3),new THREE.MeshStandardMaterial({map:T(880,440,(c,w,h)=>{c.fillStyle='#f7f9fb';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,140,160,.10)';[[90,350,200,26],[520,60,150,20],[300,200,120,18]].forEach(r=>c.fillRect(...r));const F=(s,b=700)=>c.font=`${b} ${s}px "Sign Itim","Sign Mitr",sans-serif`;c.fillStyle='#2a6fdb';F(54);c.fillText('งานวันนี้ · TODAY',36,72);c.strokeStyle='#2a6fdb';c.lineWidth=5;c.beginPath();c.moveTo(36,92);c.quadraticCurveTo(220,102,430,90);c.stroke();F(38,500);
     [['ประกอบเครื่องเล่นเกม',1],['ออฟฟิศมินิพีซี',1],['เครื่องสตรีมเมอร์',0],['จัดสายให้เรียบร้อย!',0]].forEach(([t,d],i)=>{const y=156+i*66;c.strokeStyle='#23303a';c.lineWidth=4;c.strokeRect(42,y-28,30,30);if(d){c.strokeStyle='#1f9d61';c.lineWidth=7;c.beginPath();c.moveTo(46,y-14);c.lineTo(56,y-2);c.lineTo(80,y-34);c.stroke()}c.fillStyle='#23303a';c.fillText(t,92,y)});
     /* a sketch of the next build */c.strokeStyle='#e5484d';c.lineWidth=5;c.lineJoin='round';c.strokeRect(590,110,190,250);c.strokeRect(612,134,96,96);c.strokeRect(612,258,96,26);c.strokeRect(612,306,146,34);c.strokeStyle='#2a6fdb';[160,220,280].forEach(y=>{c.beginPath();c.arc(746,y,22,0,7);c.stroke();c.beginPath();c.arc(746,y,6,0,7);c.stroke()});c.beginPath();c.arc(660,182,28,0,7);c.stroke();c.fillStyle='#e5484d';F(32);c.fillText('RGB!!',790,150,80);c.fillStyle='#23303a';F(28,500);c.fillText('ส่งก่อนเย็น',610,402)}),roughness:.3}));wb.position.set(-1.4,5.0,.14);RW.add(wb);
   bx(RW,6.8,.12,.3,0x777777,-1.4,3.05,.2);[-3.4,-2.6,-1.8].forEach((x,i)=>bx(RW,.12,.5,.12,[0xe5484d,0x2a6fdb,0x1a1a1a][i],x,3.2,.22));
   poster(FW,-15.15,2.2,3.2,4.2,(c,w,h)=>{c.fillStyle='#14532d';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 44px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText('CTRL',w/2,90);c.fillText('ALT',w/2,150);c.fillStyle='#ffd319';c.fillText('DEL',w/2,210);c.fillStyle='#bbf7d0';c.font='15px "Sign Mitr",sans-serif';c.fillText('when in doubt, reboot',w/2,h-26)});
}}
 const lamp=new THREE.Group();lamp.position.set(8.6,-2.78,-4.4);const mt=M(0x20242d,0,{metalness:.6,roughness:.4});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.5,.55,.12,20),mt);base.position.set(0,.06,0);lamp.add(base);
 const arm=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.2,8),mt);arm.position.set(0,1.2,0);arm.rotation.z=.25;lamp.add(arm);
 const hd=new THREE.Mesh(new THREE.ConeGeometry(.45,.6,20,1,true),M(0xffcc66,0,{side:THREE.DoubleSide,roughness:.5}));hd.position.set(-.5,2.3,0);hd.rotation.z=.9;lamp.add(hd);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),new THREE.MeshBasicMaterial({color:0xfff2c0}));bulb.position.set(-.62,2.2,0);lamp.add(bulb);sc.add(lamp);
 
 {const m=Props.mesh(Props.plantGeo('bush','stone',2),{material:Props.matIn});m.position.set(-9.0,-2.77,.2);m.scale.setScalar(1.5);sc.add(m)}}
/* storefront interior: beams + pendant lamps, rug, plants, baseboards, warm LED cove, wall frames */
function shopDecor(){if(typeof Shop=='undefined'||!Shop.scene||Shop.scene.userData.rl)return;const S=Shop.scene;S.userData.rl=1;
 const mt=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0,emissive:c,emissiveIntensity:.3},o));   /* slight self-light so street props stay readable at night */
 const add=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;S.add(o);return o};
 const bx=(w,h,d,c,x,y,z,o)=>add(new THREE.BoxGeometry(w,h,d),typeof c=='number'?mt(c,o):c,x,y,z);
 const wood=mt(0x5a3a22,{roughness:.7});
 [-1,1].forEach(sg=>{bx(.07,.26,9.5,wood,sg*5.96,.13,-.25);bx(.05,.05,9.5,new THREE.MeshBasicMaterial({color:0xffd9a0}),sg*5.95,3.72,-.25)});   /* baseboards + warm LED cove */
 const rug=add(new THREE.PlaneGeometry(3.6,2.35),new THREE.MeshStandardMaterial({roughness:1,map:T(512,336,(x,w,h)=>{x.fillStyle='#3b5a7a';x.fillRect(0,0,w,h);noise(x,w,h,9000,.12);x.strokeStyle='#f5c542';x.lineWidth=10;x.strokeRect(22,22,w-44,h-44);x.strokeStyle='#e8553d';x.lineWidth=5;x.strokeRect(44,44,w-88,h-88);x.fillStyle='#2de2ff';x.beginPath();x.moveTo(w/2,92);x.lineTo(w/2+70,h/2);x.lineTo(w/2,h-92);x.lineTo(w/2-70,h/2);x.fill();x.fillStyle='#3b5a7a';x.beginPath();x.moveTo(w/2,130);x.lineTo(w/2+36,h/2);x.lineTo(w/2,h-130);x.lineTo(w/2-36,h/2);x.fill()})}),-.4,.012,-.8);rug.rotation.x=-Math.PI/2;
 /* proper product shelving: back-wall unit, dressed left-wall shelf */
 {const PM=typeof World!='undefined'&&World.productMat,wd=mt(0x6b4a2b,{roughness:.7}),wd2=mt(0x3b2a1c,{roughness:.8}),led=new THREE.MeshBasicMaterial({color:0xffe2b0});
  const SZ={0:[.5,.3,.36],1:[.28,.28,.28],2:[.28,.28,.14],3:[.28,.2,.2],4:[.44,.26,.3],5:[.34,.34,.12]};   /* GPU CPU RAM SSD PSU FAN */
  const tag=(x,y,z,ry,txt,col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.1),new THREE.MeshBasicMaterial({map:T(256,38,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 24px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+1)})}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)};
  const row=(x0,x1,y,z,dir,k,rowTag,col)=>{const [bw,bh,bd]=SZ[k],gap=.05,n=Math.floor((x1-x0)/(bw+gap));for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n;const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),World.productMats?World.productMats(k,dir>0?'-z':'+z'):PM?PM(k):mt(0x888888));b.position.set(x,y+.03+bh/2,z);b.rotation.y=(Math.random()-.5)*.06;b.castShadow=true;S.add(b);if(Shop.infoBox)Shop.infoBox(b,k)}tag((x0+x1)/2,y-.045,z-dir*.24,dir>0?Math.PI:0,rowTag,col)};
  /* back-wall unit (x -4.5..-0.6 at z 4.2, facing the shop) */
  {const x0=-4.5,x1=-.6,z=4.2,ys=[.45,.95,1.45,1.95],cats=[[4,'PSU','#1f8a4c'],[0,'GPU','#a3202a'],[1,'CPU','#1f58b8'],[2,'RAM','#6d3fa0']];
   bx(x1-x0+.1,2.45,.05,wd2,(x0+x1)/2,1.22,z+.2);[x0,(x0+x1)/2,x1].forEach(x=>bx(.06,2.45,.42,wd,x,1.22,z));bx(x1-x0+.1,.06,.46,wd,(x0+x1)/2,2.45,z);
   ys.forEach((y,i)=>{bx(x1-x0,.05,.42,wd,(x0+x1)/2,y,z);bx(x1-x0-.1,.025,.025,led,(x0+x1)/2,y-.04,z-.19);[[x0+.08,(x0+x1)/2-.07],[(x0+x1)/2+.07,x1-.08]].forEach(([a,b])=>row(a,b,y,z+.02,1,cats[i][0],cats[i][1],cats[i][2]))})}
  /* left-wall shelf: back board, uprights, under-shelf light */
  bx(.04,2.5,4.9,wd2,-5.95,1.25,-1.4);[-3.75,-1.4,.95].forEach(z=>bx(.5,2.5,.05,wd,-5.7,1.25,z));[.55,1.35,2.15].forEach(y=>bx(.02,.025,4.5,led,-5.5,y-.05,-1.4));}
 /* counter top: register, bell, tip jar, tablet, succulent, mug */
 {const mk=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=true;S.add(o);return o},top=1.08,dk=mt(0x20242d,{roughness:.5}),mtl=mt(0xc9ced8,{metalness:.6,roughness:.3});
  const cs=Props.counterSet();cs.position.set(1.2,top,1.74);S.add(cs)}
 /* tables: price cards + a keyboard & mouse at the demo PC */
 {const card=(x,z,t,ry=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,.17),new THREE.MeshBasicMaterial({map:T(128,84,(c,w,h)=>{c.fillStyle='#fff8e0';c.fillRect(0,0,w,h);c.fillStyle='#b3121f';c.fillRect(0,0,w,18);c.fillStyle='#1d1a33';c.font='bold 40px "Sign Mitr",sans-serif';c.textAlign='center';c.fillText(t,w/2,64)})}));m.position.set(x,.84,z);m.rotation.set(-.3,ry,0);S.add(m);bx(.01,.1,.01,0x333333,x,.8,z-.01)};
  [-4.1,-2.7].forEach((x,i)=>card(x,-3.85,['฿24K','฿35K'][i],Math.PI));[2.7,4.1].forEach((x,i)=>card(x,-3.85,['฿42K','฿59K'][i],Math.PI));
  bx(.5,.025,.17,0x1a1d24,-2.45,.775,1.28);bx(.07,.03,.1,0x1a1d24,-2.0,.78,1.3)}
 /* stacked PC cartons, floor lamp, wall clock */
 {const carton=(x,y,z,ry,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,emissive:0x222222,map:T(128,128,(c,cw,ch)=>{c.fillStyle='#c9a56b';c.fillRect(0,0,cw,ch);c.fillStyle='#8a6a3a';c.fillRect(0,ch/2-5,cw,10);c.fillStyle='#b3121f';c.fillRect(12,12,60,26);c.fillStyle='#fff';c.font='bold 20px "Sign Mitr",sans-serif';c.fillText('PC',24,32);c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<4;i++)c.fillRect(12,ch-50+i*9,70-i*8,3)})}));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;S.add(m)};
  if(window.Look&&Look.fest){carton(3.6,.4,3.78,-.08,.7,.8,.5);carton(3.62,1.1,3.78,.07,.62,.6,.46)}else{carton(4.5,.4,3.6,.1,.7,.8,.5);carton(3.8,.4,3.7,-.15,.7,.8,.5);carton(4.15,1.1,3.65,.05,.7,.6,.5)}   /* at Christmas the tree needs that corner */
  const lamp=new THREE.Group();lamp.position.set(5.62,0,3.95);S.add(lamp);const lm2=mt(0x20242d,{metalness:.5,roughness:.4});
  [[.22,.03,0],[.02,1.5,.75]].forEach(([r,h,y])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),lm2);c.position.y=y||.015;lamp.add(c)});
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.18,.3,.34,16,1,true),new THREE.MeshStandardMaterial({color:0xffe9b0,emissive:0xffd68a,emissiveIntensity:.9,side:THREE.DoubleSide}));sh.position.y=1.6;lamp.add(sh);
  const clk=new THREE.Mesh(new THREE.CircleGeometry(.28,28),new THREE.MeshBasicMaterial({map:T(128,128,(c,w,h)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=6;c.stroke();c.lineCap='round';c.beginPath();c.moveTo(64,64);c.lineTo(64,28);c.moveTo(64,64);c.lineTo(88,74);c.stroke();c.fillStyle='#b3121f';c.beginPath();c.arc(64,64,5,0,7);c.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(64+Math.sin(a)*50,64-Math.cos(a)*50);c.lineTo(64+Math.sin(a)*57,64-Math.cos(a)*57);c.lineWidth=4;c.stroke()}})}));clk.position.set(5.93,2.75,2.7);clk.rotation.y=-Math.PI/2;S.add(clk);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.29,.025,8,28),mt(0x20242d));rim.position.set(5.92,2.75,2.7);rim.rotation.y=-Math.PI/2;S.add(rim)}
 {const p=Props.plant('broad','clay',1.25);p.position.set(-5.35,0,-4.35);S.add(p)}
 /* facade: window flower boxes, door planters, welcome mat, string lights */
 const leaf=mt(0x2f9e4f,{roughness:.8}),bloom=[0xff4d6d,0xffd166,0xff9ff3,0xffffff];
 [-3.42,3.42].forEach((x,k)=>{bx(3.5,.24,.34,0x6b4226,x,.64,-5.32);{const b=Props.bag();for(let i=0;i<8;i++)Props.bush(b,-1.55+i*.443,.88,0,.17,{n:34,bloom:3,c:['#ff5f7e','#ffd166','#f7a8cf','#ffffff'][(i+k)%4]});const f=Props.mesh(Props.geo(b));f.position.set(x,0,-5.32);S.add(f)}});
 [-1.8,1.8].forEach((x,i)=>{const p=Props.plant('cone',i?'dark':'stone',1.3);p.position.set(x,0,-5.55);S.add(p)});
 const mat=add(new THREE.PlaneGeometry(1.5,.8),new THREE.MeshStandardMaterial({roughness:1,map:T(256,136,(c,w,h)=>{c.fillStyle='#b3121f';c.fillRect(0,0,w,h);c.strokeStyle='#ffe9a8';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#fff';c.font='bold 40px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('WELCOME',w/2,h/2)})}),0,.016,-5.55);mat.rotation.x=-Math.PI/2;
 {const n=22,bm=new THREE.MeshBasicMaterial({color:0xfff0b8}),wire=[];for(let i=0;i<n;i++){const t=i/(n-1),x=-5.9+t*11.8,y=2.5-Math.sin(t*Math.PI*4)*0+(-.18)*Math.abs(Math.sin(t*Math.PI*4));const b=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),bm);b.position.set(x,y,-6.12);S.add(b)}}
 /* street across the road: flower pots, café tables with umbrellas, pennant bunting */
 const UC=[0xff6b81,0xffd166,0x4fd1c5,0xa29bfe,0xff9f43];
 for(let i=0;i<10;i++){const cx=-27+i*6;
  [-2.3,2.3].forEach((dx,k)=>{const p=Props.plant((i+k)%3?'bloom':'bush','clay',.95,'#'+new THREE.Color(UC[(i+k)%5]).lerp(new THREE.Color(0xb08a6a),.35).getHexString());p.position.set(cx+dx,.012,-17.7);S.add(p);Shop.DIST.push(p)});
  if(i%3==1){const g=new THREE.Group();g.position.set(({1:-10.6,4:1.4,7:7.4})[i],.12,-16.5);   /* beside a shop door, clear of every lamp, pole, traffic light and tree (an umbrella is .95 wide) */S.add(g);const col=UC[i%5];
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
 list.forEach(r=>r.traverse(o=>{const m=o.material;if(!o.isMesh||o.userData.live||!m||Array.isArray(m)||m.type!='MeshStandardMaterial'||m.vertexColors||m.map||m.transparent||m.emissiveMap||(m.emissiveIntensity>0&&m.emissive.getHex()&&m.emissive.getHex()!=m.color.getHex()))return;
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
function dreamPC(X,Y,Z){const pc=Shop.pcModel(.68,.2,0);pc.position.set(X,Y,Z);const lit=pc.userData.lit,tint=lit.onBeforeRender;lit.onBeforeRender=()=>{tint();pc.rotation.y=performance.now()/1000*.35};return pc}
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
  const tl=Props.tools();tl.position.set(3.25,2.05,z);tl.rotation.y=Math.PI;live.add(tl)}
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
 try{const n0=sc.children.length;room();const L_=sc.children.slice(n0);L_.filter(o=>o.isLight).forEach(o=>FX.push(o));mergeDecor(sc,L_.filter(o=>!o.isLight&&!o.userData.live&&!DEN.front.includes(o)))}catch(e){console.warn('realism',e)}   /* the furniture is a few merged meshes, so it stays on every quality; only the two extra lamps go on "low" */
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
