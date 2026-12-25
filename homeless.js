/* homeless.js — คนไร้บ้าน ขอทาน และวณิพก: มีที่ประจำ มีชื่อ มีท่าทาง สีหน้า และอารมณ์ของตัวเอง
   People without a home, each with a name, a place, things of their own and feelings that show. They are neighbours, not a danger:
   the player can share food from the bag or 20 baht (F), and passers-by do so too. Loads after hotbar.js and pets.js, before soi.js, which borrows sleeper() for the alleys at night.
   Everyone here is a Shop person with p.ctl (nobody else moves them) and p.stay (cannot be played). Poses are laid over Shop.anim. */
const Homeless=(()=>{
if(typeof Shop=='undefined'||!Shop.spawn||typeof Acts=='undefined')return{};
const T=THREE,PI=Math.PI,S=Shop.scene,V=Acts.V,K=Acts.K,$=id=>document.getElementById(id),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=t=>{t=cl(t,0,1);return t*t*(3-2*t)},PICK=a=>a[(Math.random()*a.length)|0];
const hour=()=>s.clock%24,shut=h=>h>=20.5||h<5.8;   /* when they sleep */

/* ---------- legs: ankle i (0 left, 1 right) to a point in the person's own space, the knee towards pole ---------- */
const q1=new T.Quaternion(),q2=new T.Quaternion(),mx=new T.Matrix4();
function leg(f,i,p,pole){const l=f.legs[i],h=l.parent,A=.39,B=.385;f.g.updateWorldMatrix(true,false);h.updateWorldMatrix(true,false);
 const t=h.worldToLocal(f.g.localToWorld(p.clone())).sub(l.position),d=cl(t.length(),.1,A+B-.004);t.normalize();h.getWorldQuaternion(q1).invert().multiply(f.g.getWorldQuaternion(q2));
 const u=pole.clone().applyQuaternion(q1);u.addScaledVector(t,-u.dot(t)).normalize();const x=(A*A-B*B+d*d)/(2*d),y=Math.sqrt(Math.max(0,A*A-x*x)),e=t.clone().multiplyScalar(x).addScaledVector(u,y),g=t.clone().multiplyScalar(d).sub(e).normalize();e.normalize();
 const c=cl(e.dot(g),-1,1),Y=e.clone().negate(),Z=g.clone().addScaledVector(e,-c).negate();if(Z.lengthSq()<1e-6)Z.copy(u);Z.normalize();l.quaternion.setFromRotationMatrix(mx.makeBasis(V().crossVectors(Y,Z),Y,Z));f.knees[i].rotation.set(Math.acos(c),0,0)}
/* toes along z, top of the foot along y (person space) */
function foot(f,i,z,y){const o=f.feet[i];z=z.clone().normalize();y=y.clone().addScaledVector(z,-y.dot(z)).normalize();o.parent.updateWorldMatrix(true,false);o.parent.getWorldQuaternion(q1).invert().multiply(f.g.getWorldQuaternion(q2));o.quaternion.setFromRotationMatrix(mx.makeBasis(V().crossVectors(y,z),y,z)).premultiply(q1)}
const at=(f,o,x,y,z)=>{o.updateWorldMatrix(true,false);return f.g.worldToLocal(o.localToWorld(V(x,y,z)))};
/* a hand glides to its next place instead of jumping there */
function hand(o,i,k,dt,v=6){const c=o.hk[i]||(o.hk[i]={w:k.w.clone(),d:k.d.clone(),z:k.z.clone(),g:k.g}),e=1-Math.exp(-dt*v);c.w.lerp(k.w,e);c.d.lerp(k.d,e).normalize();c.z.lerp(k.z,e).normalize();c.g=lp(c.g,k.g,e);Acts.set(o.p,i,c);o.p.grip=o.p.grip||[0,0];o.p.grip[i]=c.g}

/* ---------- ways to sit. sl = how far the back sinks forward ---------- */
const SIT={
 /* cross-legged */
 cross(f,sl){f.hips.position.set(0,.135,-.03);f.hips.rotation.set(-.05,0,0);leg(f,0,V(.12,.075,.25),V(-1,.22,.5));leg(f,1,V(-.14,.07,.35),V(1,.22,.5));foot(f,0,V(.85,-.05,.5),V(-.35,.55,.75));foot(f,1,V(-.85,-.05,.5),V(.35,.55,.75));back(f,sl)},
 /* both legs folded to one side, the polite way to sit on a mat */
 polite(f,sl){f.hips.position.set(-.02,.125,-.02);f.hips.rotation.set(0,.12,-.05);leg(f,0,V(.24,.07,.16),V(-.75,.12,1));leg(f,1,V(.40,.07,-.04),V(.35,.12,1));foot(f,0,V(.95,-.1,-.2),V(.1,.75,.6));foot(f,1,V(.8,-.1,-.6),V(.2,.8,.5));back(f,sl);f.body.rotation.z=.05},
 /* knees up against the chest */
 hug(f,sl){f.hips.position.set(0,.13,-.04);f.hips.rotation.set(-.12,0,0);[0,1].forEach(i=>{const q=i?1:-1;leg(f,i,V(q*.095,.09,.37),V(q*.05,1,.35));foot(f,i,V(q*.12,0,1),V(0,1,0))});back(f,.2+sl)},
 /* on a low stool */
 stool(f,sl){f.hips.position.set(0,.37,-.02);f.hips.rotation.set(0,0,0);leg(f,0,V(-.19,.09,.33),V(-.3,1,.5));leg(f,1,V(.18,.09,.40),V(.3,1,.5));foot(f,0,V(-.25,0,1),V(0,1,0));foot(f,1,V(.2,0,1),V(0,1,0));back(f,sl)}};
function back(f,sl){f.body.rotation.set(sl*.6,0,0);f.chest.rotation.set(sl*.45,0,0)}
/* k: 0 lying on the side with the head towards -z, 1 sitting up on the same spot. face = pose once up */
function lie(o,k,sit,sl){const f=o.p.f,g=f.g,h=g.scale.y||1,e=ss(k),th=PI/2*(1-e);if(e>=1){g.rotation.x=0;g.position.set(o.x,o.y0||0,o.z);SIT[sit](f,sl);return}
 const hy=lp(.86,.13,e);f.hips.position.set(0,hy,0);f.hips.rotation.set(0,1.32*(1-e),0);back(f,lp(.12,sl,e));f.neck.rotation.set(.12*(1-e),0,0);f.head.rotation.set(.1*(1-e),0,0);
 const D=o.yaw,s_=hy*Math.sin(th);g.rotation.order='YXZ';g.rotation.x=-th;g.position.set(o.x+Math.sin(D)*s_*h,(o.y0||0)+(lp(.205,.13,e)-hy*Math.cos(th))*h,o.z+Math.cos(D)*s_*h);
 [0,1].forEach(i=>{const q=i?1:-1;leg(f,i,V(lp(.04+.10*i,q*.095,e),lp(.30+.05*i,.09,e),lp(-q*.055,.37,e)),V(1-e,e,lp(-.12,.35,e)));if(e<.5)foot(f,i,V(.35,-.9,0),V(.9,.35,0));else foot(f,i,V(q*.12,0,1),V(0,1,0))})}

const MAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,defines:{STANDARD:'',NOSNOW:'',NODETAIL:''}}),MATD=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide,defines:{STANDARD:'',NOSNOW:'',NODETAIL:''}});
const bar=(a,b,r,n=7)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));return g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};

/* ---------- looks: weathered, tidy, each one different ---------- */
const BASE={plain:1,apron:0,tie:0,cane:0,shades:0,crown:0,camo:0,ears:0,bow:0,num:0,skirt:false,tails:false,band:0,stache:0,noPack:1,acc:.6,acc2:.3,animal:null,wings:null,horns:0,halo:0,handbag:0,role:'',beard:0,hat:null,coat:null,lines:1,iris:'#4a3324'};
const LOOK={
 boon:{hat:'knit',female:false,skin:0xb9825a,shirt:0x7d6a4c,style:3,long:true,coat:0x56614a,jacket:1,pants:0x4a463e,beard:1,stub:1,hair:0xb9b4ab,hs:0,shoe:0x3a332b,h:.97},
 kaew:{female:true,skin:0xc08a62,shirt:0xb98a94,style:2,long:true,coat:0x7c6a86,jacket:1,pants:0x5a4a58,hair:0xc9c5be,hs:4,shoe:0x5b4a3c,h:.9},
 sin:{female:false,skin:0xb07a52,shirt:0xe6dfcf,style:6,long:true,pants:0x3b4252,stache:1,hair:0x8e8a84,hs:5,shoe:0x2c2723,h:.98},
 man:{hat:'knit',female:false,skin:0xb9825a,shirt:0x6b5d4a,style:3,long:true,coat:0x4a4034,jacket:1,pants:0x3a3a34,beard:1,hair:0x8a857c,hs:0,h:.97},
 lad:{female:false,skin:0xc68e63,shirt:0x5b6f7d,style:3,long:true,pants:0x35383f,hair:0x2a1d16,hs:1,stub:1,lines:0,h:1},
 aunt:{female:true,skin:0xbd875f,shirt:0x8d7a5a,style:2,long:true,coat:0x5d6b66,jacket:1,pants:0x47423d,hair:0x4c433d,hs:3,h:.93}};
const look=n=>Object.assign(Shop.randomLook(!!LOOK[n].female),{hs:0},BASE,LOOK[n]);

/* a knitted cap with a turned-up edge, and round dark glasses (both sit on the head bone) */
const beanie=c=>Folk.solid([[new T.SphereGeometry(.186,22,12,0,PI*2,0,PI*.5).scale(1,1.06,1.06).translate(0,.045,-.008),c],[new T.TorusGeometry(.181,.022,8,30).rotateX(PI/2).scale(1,1.5,1.06).translate(0,.052,-.008),c,.82],...[...Array(22)].map((_,i)=>[new T.BoxGeometry(.006,.058,.006).translate(0,.052,.204).rotateY(i/22*2*PI).scale(1,1,1.05).translate(0,0,-.008),c,.92])],MAT);
const specs=()=>Folk.solid([...[-1,1].flatMap(q=>[[new T.CylinderGeometry(.037,.037,.008,22).rotateX(PI/2).rotateY(q*.30).translate(q*.058,.008,.176),0x14161a],[new T.TorusGeometry(.037,.0042,6,22).rotateY(q*.30).translate(q*.058,.008,.178),0xb08a3e],[bar([q*.094,.012,.166],[q*.176,.016,-.005],.0036),0xb08a3e]]),[bar([-.022,.012,.187],[.022,.012,.187],.0036),0xb08a3e]],MAT);
const dress=(f,n)=>{if(n=='boon')f.head.add(beanie(0x7a4a3a));if(n=='man')f.head.add(beanie(0x47505a));if(n=='sin')f.head.add(specs())};

/* ---------- their things ---------- */
const bx=(w,h,d,x,y,z,ry=0,rx=0,rz=0)=>new T.BoxGeometry(w,h,d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z),cy=(a,b,h,x,y,z,n=14)=>new T.CylinderGeometry(a,b,h,n).translate(x,y,z),sph=(a,b,c,x,y,z)=>new T.SphereGeometry(1,14,10).scale(a,b,c).translate(x,y,z);
const solid=(l,m=MAT)=>Folk.solid(l,m);
const lumpy=(g,k)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+k*Math.sin(x*23+z*17)*Math.cos(y*19+x*7);p.setXYZ(i,x*n,y*(1+(n-1)*.6),z*n)}g.computeVertexNormals();return g};
/* a full sack: sinks at the bottom, folds run up to the tied neck, the end stands open */
const bag=(x,y,z,r,c)=>{const R=[[.02,.0],[.80,.03],[1.0,.22],[1.02,.5],[.90,.85],[.66,1.18],[.36,1.42],[.17,1.55],[.15,1.62],[.24,1.74],[.33,1.86],[.29,1.87]],n=26,P=[],I=[];R.forEach(([w,h],k)=>{for(let i=0;i<=n;i++){const a=i/n*2*PI,f=cl((h-.55)/1.0,0,1),q=1+.10*f*Math.sin(a*8+r*40)+.055*(1-f)*Math.sin(a*3+z*9)*Math.cos(h*4+x*7);P.push(x+Math.sin(a)*w*r*q,y+h*r*(1+.03*Math.sin(a*2+x*5)*f),z+Math.cos(a)*w*r*q)}if(k)for(let i=0;i<n;i++){const A=(k-1)*(n+1)+i;I.push(A,A+1,A+n+1,A+1,A+n+2,A+n+1)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(P.length/3*2).fill(0),2));g.setIndex(I);g.computeVertexNormals();return[[g,c],[new T.TorusGeometry(r*.165,r*.045,5,12).rotateX(PI/2).translate(x,y+r*1.585,z),0x3a3a36]]};
const bottle=(x,y,z,c,rx=0,ry=0)=>[[cy(.032,.034,.15,0,.075,0,10).rotateX(rx).rotateY(ry).translate(x,y,z),c],[cy(.013,.03,.05,0,.175,0,10).rotateX(rx).rotateY(ry).translate(x,y,z),c],[cy(.014,.014,.02,0,.21,0,8).rotateX(rx).rotateY(ry).translate(x,y,z),0xf2efe6]];
/* a carton with open flaps */
const carton=(x,y,z,w,h,d,ry,c=0xb98d5a)=>{const m=g=>g.rotateY(ry).translate(x,y,z);return[[m(bx(w,h,.012,0,h/2,d/2)),c],[m(bx(w,h,.012,0,h/2,-d/2)),c,.92],[m(bx(.012,h,d,w/2,h/2,0)),c,.96],[m(bx(.012,h,d,-w/2,h/2,0)),c,.88],[m(bx(w,.012,d,0,.01,0)),c,.7],[m(bx(w*.96,.008,d*.5,0,h+.06,d/2+d*.17,0,-.55)),c,1.06],[m(bx(w*.5,.008,d*.94,w/2+w*.2,h+.05,0,0,0,-.4)),c,1.02],[m(bx(.05,h*.98,.002,0,h/2,d/2+.008)),0xd9b98a]]};
/* cloth pictures: checked blanket, loincloth check, woven mat, hand-written card */
const pic=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
const check=(a,b,c)=>pic(128,128,x=>{x.fillStyle=a;x.fillRect(0,0,128,128);x.globalAlpha=.55;x.fillStyle=b;[8,72].forEach(i=>{x.fillRect(i,0,34,128);x.fillRect(0,i,128,34)});x.globalAlpha=.8;x.fillStyle=c;[54,118].forEach(i=>{x.fillRect(i,0,4,128);x.fillRect(0,i,128,4)});x.globalAlpha=.10;x.fillStyle='#000';for(let i=0;i<128;i+=2)x.fillRect(0,i,128,1)});
const cloth=(t,o={})=>new T.MeshStandardMaterial(Object.assign({map:t,roughness:.95,side:T.DoubleSide,defines:{STANDARD:'',NOSNOW:'',NODETAIL:''}},o));
const BLK=[['#5b6b7a','#8b3f3a','#e6dcc6'],['#6b7a55','#3f5a63','#e0d2ae'],['#8a5a4a','#4a4a5e','#e8d6b8'],['#7a6a8a','#a5727a','#efe4d2']];
/* a blanket over somebody asleep on the side, knees drawn up a little: origin at the feet, body along -z */
function blanket(k){const nu=22,nv=30,P=[],U=[],I=[],H=[[0,.08],[.06,.26],[.14,.36],[.28,.375],[.42,.34],[.54,.38],[.66,.43],[.80,.38],[.92,.46],[1,.45]],hh=t=>{let i=0;while(i<H.length-2&&t>H[i+1][0])i++;const [a,A]=H[i],[b,B]=H[i+1];return lp(A,B,ss((t-a)/(b-a)))};
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=j/nv,u=i/nu*2-1,x=u*.50+.015*Math.sin(t*17+u*3),x0=.02+.17*Math.exp(-Math.pow((t-.42)/.17,2)),wd=lp(.20,.25,t)+.12*Math.exp(-Math.pow((t-.42)/.2,2)),c=Math.abs(x-x0)/wd,y=hh(t)*(1-ss((c-.42)/.95))+.012+.012*Math.sin(t*31+u*9)*Math.sin(u*14+t*5)*(c>.5?1:.55);P.push(x,Math.max(.046,y+.034),.10-t*1.36+.02*Math.sin(u*8));U.push(u*1.1,t*2.4)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,cloth(check(...BLK[k%4])));m.castShadow=m.receiveShadow=true;m.userData.live=1;return m}
/* the same blanket pulled up over the knees of somebody sitting */
function lap(k,m){const nu=26,nv=12,P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=j/nv,a=i/nu*2*PI,r=t*(1+.05*Math.sin(a*7)*t),y=.50*(1-ss((t-.30)/.66))+.012+.014*Math.sin(a*9)*t*(1-t)*4;P.push(Math.sin(a)*r*.44,y,.24+Math.cos(a)*r*.40);U.push(Math.sin(a)*r,Math.cos(a)*r)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,c,b,b,c,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.userData.live=1;return o}
/* bed: flattened cartons, a rolled jacket for a pillow, slippers side by side */
const bed=[[bx(.98,.012,1.0,0,.012,-.05,.03),0xb98d5a],[bx(.94,.012,1.05,.03,.026,-.98,-.05),0xc79b68],[bx(.05,.002,1.0,0,.034,-.05,.03),0xd9b98a],[lumpy(new T.CylinderGeometry(.095,.095,.46,14),.05).rotateZ(PI/2).scale(1,.8,1.15).translate(.02,.105,-1.52),0x6d7683],[new T.TorusGeometry(.092,.012,6,14).rotateY(PI/2).scale(1,.8,1.15).translate(.13,.105,-1.52),0x4b525d],
 ...[-1,1].flatMap(q=>[[sph(.045,.012,.115,-.62+q*.055,.014,.06),0x3d6b8a],[new T.TorusGeometry(.036,.008,5,10,PI).rotateY(PI/2*0).translate(-.62+q*.055,.02,.02),0x24465c]])];
const mug=(x,z,c)=>[[cy(.036,.032,.085,x,.043,z),c],[new T.TorusGeometry(.022,.006,5,10).translate(x+.044,.045,z),c]];
/* a dented alms bowl with coins and a note in it */
const bowlG=()=>solid([[new T.LatheGeometry([[.045,0],[.05,.006],[.088,.04],[.1,.078],[.094,.08],[.08,.042],[0,.018]].map(p=>new T.Vector2(...p)),22),0xa9b3bb],...[[0,.02],[.03,-.02],[-.034,.012],[.012,.05],[-.02,-.04]].map(([x,z],i)=>[cy(.0135,.0135,.004,x,.045+i*.0035,z,12),i%2?0xd9a33a:0xcfd4d9]),[bx(.085,.002,.045,.02,.058,.0,.5,.12),0x5f9a62]]);

/* a filled bread roll to eat */
Acts.ITEM.roll=()=>[[lumpy(new T.SphereGeometry(1,16,12),.05).scale(.031,.026,.078).translate(0,.008,.064),0xc98a45],[lumpy(new T.SphereGeometry(1,14,10),.12).scale(.027,.010,.074).translate(0,-.012,.066),0x6fae4a],[lumpy(new T.SphereGeometry(1,14,10),.05).scale(.030,.016,.075).translate(0,-.022,.064),0xb87838]];

/* ---------- who lives where. x, z: the spot; yaw: the way they face ---------- */
const NEIGH=[
 {id:'boon',n:['ลุงบุญ','Uncle Boon'],x:-48.28,z:-6.62,yaw:PI/2,bed:[-48.30,-5.22,PI],bk:0,sit:'cross',sl:.22,base:'tired',day:[5.8,20.5],
  near:[['มานั่งพักก่อนไหม ลุงคัดขวดอยู่','Have a rest here. I am sorting bottles'],['เมื่อก่อนลุงเป็นช่างไม้นะ มือยังจำงานได้','I was a carpenter once. The hands remember'],['ขวดใสโลละเจ็ดบาท วันนี้ได้เกือบครบสองโลแล้ว','Clear bottles, seven baht a kilo. Nearly two today']],
  ty:[['ขอบใจนะลูก ขอให้ค้าขายดีๆ','Thank you, child. May your shop do well'],['อิ่มแล้ว มีแรงเก็บขวดต่อเลย','That fills me up. Back to work']]},
 {id:'kaew',n:['ยายแก้ว','Grandma Kaew'],x:-48.24,z:-16.0,yaw:PI/2,bed:[-48.34,-17.12,0],bk:3,sit:'polite',sl:.34,base:'sad',day:[5.8,20.5],
  near:[['ช่วยยายหน่อยนะจ๊ะ','Could you help an old woman?'],['ยายเคยขายขนมครกอยู่ตลาด คนต่อแถวยาวเชียว','I sold coconut cakes at the market. Such long queues'],['หลานยายชอบคอมเหมือนหนูเลย','My grandchild loves computers, just like you']],
  ty:[['บุญรักษานะลูก','Bless you, child'],['ขอบคุณจ้ะ วันนี้ยายไม่หิวแล้ว','Thank you, dear. I will not go hungry today']]},
 {id:'sin',n:['ลุงสิน','Uncle Sin'],x:48.2,z:-16.6,yaw:-PI/2,sit:'stool',sl:.10,base:'smile',day:[9,20.5],
  near:[['ฟังเพลงก่อนไหมครับ ผมมองไม่เห็น แต่จำเสียงฝีเท้าได้','Stay for a tune? I cannot see, but I know footsteps'],['ซึงตัวนี้พ่อผมทำให้ตั้งแต่เด็ก','My father made me this lute when I was a boy'],['เสียงรถเข้าอุโมงค์นี่เป็นจังหวะให้ผมเลย','The cars in the tunnel keep time for me']],
  ty:[['ขอบคุณครับ เพลงนี้ให้คุณเลย','Thank you. This one is for you'],['ขอบคุณครับ ขอให้เดินทางปลอดภัย','Thank you. Travel safely']]}];
const HX={};
/* Uncle Boon's camp under a tarpaulin: hand cart, sacks of bottles, clay stove with a kettle, a plant he waters */
HX.boon=()=>{const g=new T.Group(),L=[
  /* his own frame: +x is the street, the wall behind at -.7, his left hand side is +z */
  [bx(1.0,.014,.92,-.1,.012,-.04),0xb98d5a],[bx(.9,.012,.8,.0,.026,.0,.08),0xc79b68],
  ...carton(-.42,.0,-.74,.42,.34,.34,.2),...carton(-.46,.36,-.76,.34,.24,.28,-.1,0xa87c4c),...bag(.10,.02,-.88,.22,0xe9ebe4),
  /* the sack he fills */...bag(.12,.0,.40,.17,0x9fb7c4),
  /* bottles waiting to be sorted */...bottle(.40,.036,-.30,0x4f8a55,PI/2,.5),...bottle(.50,.036,-.40,0xbfe0ea,PI/2,1.2),...bottle(.36,.036,-.46,0xbfe0ea,PI/2,2.2),...bottle(.60,.0,-.52,0x8a5a2e),...bottle(.50,.0,-.60,0x4f8a55),...bottle(.66,.0,-.38,0xbfe0ea),
  /* clay stove, embers, kettle */[cy(.15,.11,.2,.80,.10,.16,18),0xb5623a],[new T.TorusGeometry(.145,.022,7,20).rotateX(PI/2).translate(.80,.205,.16),0x9c4f2c],[bx(.05,.06,.09,.92,.07,.16),0x2a1a14],[sph(.115,.095,.115,.80,.31,.16),0x7d8790],[cy(.05,.06,.02,.80,.405,.16),0x646d75],[sph(.013,.013,.013,.80,.425,.16),0x2a2a2a],[bar([.80,.30,.05],[.80,.37,-.02],.014),0x7d8790],[new T.TorusGeometry(.085,.007,6,14,PI).rotateY(PI/2).translate(.80,.36,.16),0x3b3b3b],
  /* a mint plant in a paint tin */[cy(.085,.08,.15,.62,.075,-.78),0xd8a23a],...[...Array(9)].map((_,i)=>[sph(.045,.03,.045,.62+.07*Math.sin(i*2.4)*(i%3)/2,.18+.02*(i%4),-.78+.07*Math.cos(i*2.4)*(i%3)/2),i%2?0x4f9a4a:0x6fb35c]),
  ...mug(.52,.36,0x3f6f9a)];
 g.add(solid(L));
 g.ember=new T.Mesh(new T.SphereGeometry(.10,12,6).scale(1,.35,1),new T.MeshBasicMaterial({color:0xff7a2a}));g.ember.position.set(.80,.205,.16);g.ember.userData.live=1;g.add(g.ember);
 /* tarpaulin from the wall down to two poles, with ropes */
 const R=[],W=3.05,x0=-.70,x1=.98,zc=.72;{const n=16,m=8,P=[],C=[],I=[],c1=new T.Color(0x2f6fa8),c2=new T.Color(0xdfe7ea);for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=j/m,v=i/n,sag=.075*Math.sin(PI*v)*Math.sin(PI*u)+.045*Math.pow(Math.sin(PI*v*2),2)*u;P.push(lp(x0,x1,u),lp(2.12,1.66,u)-sag,zc-W/2+W*v);const c=(i>>1)%2?c2:c1,k=.9+.1*Math.cos(v*31)*u;C.push(c.r*k,c.g*k,c.b*k)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,b,c,b,d,c)}const t=new T.BufferGeometry();t.setAttribute('position',new T.Float32BufferAttribute(P,3));t.setAttribute('color',new T.Float32BufferAttribute(C,3));t.setIndex(I);t.computeVertexNormals();const o=new T.Mesh(t,MATD);o.castShadow=o.receiveShadow=true;o.userData.live=1;g.add(o)}
 [zc-W/2+.03,zc+W/2-.03].forEach(z=>{R.push([bar([x1-.02,0,z],[x1-.02,1.72,z],.02),0x8a6a45],[bar([x1-.02,1.68,z],[x1+.12,.02,z+(z>zc?.18:-.18)],.005,5),0xd8d2c0])});
 /* washing on a line */
 R.push([bar([x0+.05,1.80,zc+W/2-.12],[x1,1.60,zc+W/2-.12],.004,5),0xd8d2c0],...Folk.garment(0x9a6a5a,false,.12,1.62,zc+W/2-.12,0));g.add(solid(R));
 /* the hand cart stands in the alley beside the shelter */
 const c=[[bx(.62,.03,.95,0,.36,0),0x7d6744],...[-1,1].flatMap(q=>[[bx(.03,.26,.95,q*.31,.49,0),0x8a724c],[new T.TorusGeometry(.2,.03,8,20).rotateY(PI/2).translate(q*.36,.23,.12),0x23262b],[cy(.03,.03,.06,0,0,0,10).rotateZ(PI/2).translate(q*.36,.23,.12),0x9aa3ac],...[0,1,2].map(i=>[bar([q*.36,.23-.19*Math.cos(i*PI/3),.12-.19*Math.sin(i*PI/3)],[q*.36,.23+.19*Math.cos(i*PI/3),.12+.19*Math.sin(i*PI/3)],.008,5),0x9aa3ac]),[bar([q*.27,.38,-.45],[q*.27,.78,-.98],.016),0x9aa3ac]]),[bar([-.27,.78,-.98],[.27,.78,-.98],.018),0x2b3036],[bx(.62,.26,.03,0,.49,.46),0x8a724c],
  ...bag(-.10,.38,.16,.23,0xf0f1ea),...bag(.14,.38,-.20,.20,0x9fb7c4),...carton(.02,.62,.28,.36,.18,.26,.3)];const cart=solid(c);cart.position.set(.02,0,3.35);cart.rotation.y=.06;g.add(cart);return g};
/* Grandma Kaew's mat under a faded market umbrella */
HX.kaew=()=>{const g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(1.15,1.45).rotateX(-PI/2),cloth(pic(128,128,x=>{const c=['#c94f4f','#e8c66a','#4f8a7a','#e9dcc0'];for(let i=0;i<8;i++){x.fillStyle=c[i%4];x.fillRect(0,i*16,128,16)}x.fillStyle='rgba(0,0,0,.10)';for(let i=0;i<128;i+=4)x.fillRect(i,0,2,128)})));m.position.set(.18,.012,.05);m.receiveShadow=true;m.userData.live=1;g.add(m);
 const L=[/* cushion */[lumpy(new T.CylinderGeometry(.27,.27,.055,20),.02).translate(-.02,.03,0),0x8a5a6a],
  /* cloth bag, flask, betel basket, fan */...bag(-.30,.01,.60,.15,0x7a5a3e),[cy(.05,.05,.24,-.06,.13,.62),0x3f8a8a],[cy(.034,.04,.05,-.06,.27,.62),0xe8e2d2],[cy(.10,.085,.09,.14,.055,.56,18),0xc79a5a],[new T.TorusGeometry(.1,.01,6,20).rotateX(PI/2).translate(.14,.10,.56),0x9a7038],[sph(.045,.03,.045,.12,.12,.55),0x6fa04a],[sph(.04,.03,.04,.17,.12,.58),0x8ab55a],
  /* umbrella */[cy(.022,.022,2.25,-.54,1.12,-.56),0xb9c0c6],[cy(.19,.22,.09,-.54,.045,-.56,18),0x9a9a94]];
 g.add(solid(L));const P=[],C=[],I=[],n=16,R=1.12,c1=new T.Color(0xd98a7a),c2=new T.Color(0xefe3cf);for(let i=0;i<n;i++){const c=(i>>1)%2?c1:c2;[0,1].forEach(q=>{const a=(i+q)/n*2*PI,o=P.length/3;[[0,0],[.5,.16],[1,.44],[1.0,.56]].forEach(([r,d])=>{const w=r*(1-.03*Math.abs(Math.cos(a*4))*(r>.6?1:0));P.push(Math.sin(a)*R*w,-d,Math.cos(a)*R*w);C.push(c.r,c.g,c.b)});if(q)for(let k=0;k<3;k++){const A=o-4+k,B=o+k;I.push(A,A+1,B,B,A+1,B+1)}})}
 const t=new T.BufferGeometry();t.setAttribute('position',new T.Float32BufferAttribute(P,3));t.setAttribute('color',new T.Float32BufferAttribute(C,3));t.setIndex(I);t.computeVertexNormals();const u=new T.Mesh(t,MATD);u.position.set(-.54,2.26,-.56);u.rotation.z=-.16;u.castShadow=u.receiveShadow=true;u.userData.live=1;g.add(u);
 g.bowl=bowlG();g.add(g.bowl);return g};
/* Uncle Sin: stool, open lute case for coins, white cane, a card */
HX.sin=()=>{const g=new T.Group(),L=[[cy(.155,.17,.03,0,.315,-.02,18),0xd2503f],...[0,1,2,3].map(i=>[bar([.115*Math.cos(i*PI/2+.78),.31,-.02+.115*Math.sin(i*PI/2+.78)],[.16*Math.cos(i*PI/2+.78),0,-.02+.16*Math.sin(i*PI/2+.78)],.016),0xb8402f]),
  /* open case */[bx(.34,.02,.72,.80,.012,.02),0x2b2422],...[-1,1].map(q=>[bx(.02,.09,.72,.80+q*.17,.05,.02),0x3a302c]),...[-1,1].map(q=>[bx(.34,.09,.02,.80,.05,.02+q*.36),0x3a302c]),[bx(.30,.012,.68,.80,.026,.02),0x8a2f3a],[bx(.02,.34,.72,.575,.22,.02,0,0,.35),0x3a302c],[bx(.008,.30,.66,.588,.22,.02,0,0,.35),0x8a2f3a],
  ...[[.76,-.1],[.84,.05],[.78,.2],[.86,-.2],[.73,.08],[.82,.27]].map(([x,z],i)=>[cy(.0135,.0135,.004,x,.036,z,12),i%2?0xd9a33a:0xcfd4d9]),...[[.80,-.02,.4,0x5f9a62],[.77,.15,-.5,0x4f7fb0],[.85,.16,1.1,0x5f9a62]].map(([x,z,r,c])=>[bx(.09,.003,.046,x,.04,z,r),c]),
  /* white cane against the wall, small bag */[bar([-.52,.0,.42],[-.70,1.18,.52],.011),0xf2f2ee],[bar([-.52,.0,.42],[-.545,.16,.434],.0118),0xc9302c],...bag(-.42,0,-.46,.15,0x4d5a6b)];
 g.add(solid(L));const sg=new T.Mesh(new T.PlaneGeometry(.42,.27),cloth(pic(256,160,(x,w,h)=>{x.fillStyle='#c9a06a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(90,60,30,.35)';x.lineWidth=2;for(let i=10;i<w;i+=18){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}x.fillStyle='#2b211a';x.textAlign='center';const F_=(window.World&&World.FT)||'sans-serif';x.font='600 46px '+F_;x.fillText('ขอบคุณครับ',w/2,76);x.font='500 26px '+F_;x.fillText('Thank you',w/2,120)})));sg.position.set(.86,.135,-.66);sg.rotation.set(-.28,PI/2,0,'YXZ');sg.userData.live=1;g.add(sg);
 return g};
/* the lute (a northern "sueng"): round back, long neck, four pegs. origin at the middle of the body, neck along +x */
const luteG=()=>solid([[new T.SphereGeometry(.15,22,14).scale(1,1,.42),0x8a4f2a],[cy(.143,.143,.012,0,0,0,26).rotateX(PI/2).translate(0,0,.05),0xc98a4c],[cy(.03,.03,.014,0,0,0,18).rotateX(PI/2).translate(.02,0,.052),0x2a1a12],[bx(.52,.045,.03,.38,0,.045),0x6e3d20],[bx(.14,.06,.028,.70,.012,.036,0,0,.16),0x5a3018],...[0,1,2,3].map(i=>[bar([.66+.03*i,-.05,.04],[.66+.03*i,.06,.04],.005,5),0xe8dcc0]),[bx(.012,.07,.02,-.075,0,.06),0x3a2214],...[-1.5,-.5,.5,1.5].map(i=>[bar([-.075,i*.011,.068],[.66,i*.008,.066],.0011,3),0xe8e4d8]),...[0,1,2,3,4,5].map(i=>[bx(.004,.045,.006,.20+i*.07,0,.063),0xd9c9a0])]);

/* ---------- a gift: a coin or a lunch box flies over, hands meet in thanks, the face changes ---------- */
const coin=solid([[cy(.022,.022,.006,0,0,0,16),0xe0b04a],[cy(.016,.016,.0075,0,0,0,16),0xf3d68a]]);coin.visible=false;S.add(coin);const fly={o:null,t:0,a:V(),b:V()};
const ping=(f,v,d=0)=>{if(typeof tone=='function')tone(f,.16,'sine',v,d)};
function toss(from,to){fly.a.copy(from);fly.b.copy(to);fly.t=0;fly.on=1}
function thank(o,food,k){o.st='wai';o.t=3.2;o.mood='touched';o.glad=food?70:45;o.day=s.day;if(k!=null)o.p.text=L(o.d.ty[k]);o.said=4.5;if(food)o.meal=22}

/* ---------- one frame of one person ---------- */
function mood(o,m){const p=o.p;p.mt=99;p.shock=1;if(p.mood!==m){p.mood=m;Shop.setMood(p.f,m)}}
const wai=o=>{const k=o.sitY;[0,1].forEach(i=>{const q=i?1:-1;hand(o,i,K(V(q*.024,k+.50,.265),V(-q*.05,1,-.12),V(-q*.12,.12,-1),.02),o.dt,9)})};
function frame(o,dt){const p=o.p,f=p.f,h=hour();o.dt=dt;p.t+=dt;p.act=null;p.at=9;f.g.rotation.y=o.yaw;Shop.anim(p,dt,false,{});p.grip=p.grip||[0,0];
 const me=Shop.pov&&!Shop.pov.dead&&Shop.pov.p.f.g.position,d=me?Math.hypot(me.x-o.x,me.z-o.z):99;o.t-=dt;o.glad=Math.max(0,(o.glad||0)-dt);if(o.said>0&&(o.said-=dt)<=0)p.text='';if(o.meal>0)o.meal-=dt;
 o.me=me;o.dist=d;o.run(o,dt,d,h);
 if(p.eat&&!(o.meal>0&&o.st!='wai'))Acts.stop(p)}
/* wake up or lie down: o.k runs 0 (asleep) – 1 (up) */
function rest(o,dt,up,sl){o.k=cl((o.k==null?(up?1:0):o.k)+(up?dt/1.5:-dt/2),0,1);const b=o.bedAt;if(o.k<1){[o.x,o.z,o.yaw]=b;lie(o,o.k,'hug',sl);o.p.top=lp(.62,1.35,o.k)}if(o.blk){o.blk.visible=o.k<.35;o.blk.scale.y=1+.022*Math.sin(o.p.t*1.35);o.lapm.visible=o.k>=.35&&(o.k<1||!!o.cosy)}
 if(o.k<.5){const f=o.p.f,m=at(f,f.head,0,-.12,.02);hand(o,0,K(m.clone().add(V(.15,-.17,-.02)),V(-.35,.9,-.1),V(.2,.1,1),.3),dt,20);hand(o,1,K(m.clone().add(V(.12,-.10,-.15)),V(-.25,1,.05),V(0,.1,1),.12),dt,20);mood(o,o.k<.12?'asleep':'tired');f.neck.rotation.set(.12,0,-.10);f.head.rotation.set(.10,0,-.10);return true}return false}
/* the fixed neighbours: sleep at night, wake, go about the day */
function neighbour(o,dt,d,h){const p=o.p,f=p.f,D=o.d,night=o.bedAt&&shut(h);
 if(o.bedAt&&(night||o.k!=null&&o.k<1)){if(rest(o,dt,!night,.25)||o.k<1){p.text=night&&o.k<.05&&d<7?'💤':'';o.can=false;o.hk=o.k<.5?o.hk:[];return}[o.x,o.z,o.yaw]=[D.x,D.z,D.yaw];f.g.position.set(o.x,0,o.z);p.top=1.45;o.hk=[]}
 o.sitY=D.sit=='stool'?.37:.13;p.top=D.sit=='stool'?1.7:1.45;const glad=o.glad>0,near=d<3.3;
 SIT[D.sit](f,D.sl*(glad||near?.45:1));o.can=d<2.1&&o.st!='wai'&&!(o.meal>0)&&!glad;
 if(near&&!o.nr&&o.st!='wai'){o.nr=1;o.i=((o.i==null?(Math.random()*3)|0:o.i)+1)%D.near.length;p.text=L(D.near[o.i]);o.said=6}if(d>5)o.nr=0;
 if(o.st=='wai'){if(o.t<=0)o.st=null;const q=ss((3.2-o.t)/.5)*ss(o.t/.5);wai(o);f.body.rotation.x+=.16*q;f.neck.rotation.x+=.20*q;f.head.rotation.x+=.26*q;f.neck.rotation.y*=1-q;f.head.rotation.y*=1-q;mood(o,o.t>1.2?'touched':'happy');return}
 if(o.meal>0){Acts.eat(p,dt,{kind:'roll',hand:1,plate:[.10,.22,.42],cup:null,other:[-.16,.30,.26]});o.hk=[];mood(o,'happy');return}
 o.busy(o,dt,d,near,glad)}
const BUSY={
 /* sorting bottles by day, warming his hands at the stove from dusk */
 boon(o,dt,d,near,glad){const p=o.p,f=p.f,dusk=hour()>17.2||hour()<7.2,W=p.t;mood(o,near?(glad?'smile':'hope'):glad?'smile':dusk?'neutral':'tired');
  if(near){[0,1].forEach(i=>{const q=i?1:-1;hand(o,i,K(V(q*.27,.30,.24),V(-q*.1,-.25,1),V(-q*.6,.8,.1),.25),dt)});if(o.bot)o.bot.visible=false;return}
  if(dusk){const r=ss(Math.sin(W*.5)*3);[0,1].forEach(i=>{const q=i?1:-1;hand(o,i,r>.5?K(V(-.02+q*.05+Math.sin(W*9)*.012*q,.40,.40),V(-q*.45,.25,.9),V(0,.95,-.2),.1):K(V(-.10+q*.10,.44,.44+.02*Math.sin(W*1.3+i)),V(-.25,.35,.9),V(-q*.9,.35,-.1),.06),dt,4)});f.neck.rotation.y=lp(f.neck.rotation.y,.25,.6);f.head.rotation.x+=.18;if(o.bot)o.bot.visible=false;return}
  /* take one (right hand side), turn it in the light, drop it in the sack on the left */
  const u=(W/5.6)%1,G=K(V(.36,.16,.36),V(.25,-.85,.45),V(-.6,.2,.75),.35),H=K(V(.10,.47,.33),V(-.35,.25,.9),V(-.2,.95,-.2),1),Dn=K(V(-.40,.50,.12),V(-.75,-.35,.35),V(.1,.5,.85),1),a=u<.18?G:u<.24?Object.assign({},G,{g:1}):u<.62?H:u<.80?Dn:u<.85?Object.assign({},Dn,{g:.1}):G;
  hand(o,1,a,dt,5.5);hand(o,0,u>.26&&u<.60?K(V(-.06,.45,.40),V(.55,.15,.8),V(.1,.95,-.2),.55):K(V(-.27,.30,.20),V(.1,-.25,1),V(.6,.8,.1),.25),dt,5);
  if(!o.bot){o.bot=solid(bottle(0,0,0,0xbfe0ea));o.bot.position.set(-.03,-.088,-.06);o.bot.rotation.x=PI/2}if(o.bot.parent!==f.hands[1])f.hands[1].add(o.bot);o.bot.visible=u>.2&&u<.82;const y=u<.24?-.5:u<.62?.05+Math.sin(W*1.2)*.08:u<.85?.55:.1;o.ly=lp(o.ly||0,y,1-Math.exp(-dt*4));f.neck.rotation.y=o.ly*.45;f.head.rotation.y=o.ly*.55;f.head.rotation.x=.26;f.neck.rotation.x=.14;
  if(u<.24||u>.62&&u<.85)f.chest.rotation.y=u<.24?.22:-.25},
 /* head low, hands in the lap; the bowl goes up with both hands when somebody comes by */
 kaew(o,dt,d,near,glad){const p=o.p,f=p.f,by=near||o.by>0;mood(o,by?(glad?'smile':'hope'):glad?'smile':'sad');o.up=lp(o.up||0,by?1:0,1-Math.exp(-dt*3.2));const b=o.g.bowl,e=ss(o.up),A=V(.0,lp(.055,.43+.012*Math.sin(p.t*2.2),e),lp(.60,.40,e));b.position.set(A.z,A.y,-A.x);b.rotation.x=-.12*e;
  if(o.up>.06)[0,1].forEach(i=>{const q=i?1:-1;hand(o,i,K(V(q*.115,A.y-.018,A.z-.065),V(-q*.30,.02,.95),V(q*.85,.5,.0),.2),dt,9)});
  else{const r=Math.sin(p.t*.8)*.02;[0,1].forEach(i=>{const q=i?1:-1;hand(o,i,K(V(q*.055+.01,.235+i*.03,.25+r*i),V(-q*.75,-.12,.62),V(0,.9,.2),.4),dt,5)});if(!glad){f.neck.rotation.x+=.20;f.head.rotation.x+=.24;f.neck.rotation.y*=.3;f.head.rotation.y*=.3}
   /* now and then she wipes her eyes */const w=(p.t/11)%1;if(!glad&&w>.86){const m=at(f,f.head,.05,.0,.18);hand(o,1,K(m.add(V(.055+Math.sin(p.t*7)*.012,-.105,.03)),V(-.45,.85,.25),V(-.2,.3,-.9),.55),dt,8)}}},
 /* plays with his eyes closed behind the glasses; tapping foot, swaying head */
 sin(o,dt,d,near,glad){const p=o.p,f=p.f,W=p.t*2.4;mood(o,near||glad?'happy':'smile');const sw=Math.sin(W*.5)*.05;f.chest.rotation.y=.10+sw;f.body.rotation.z=sw*.5;f.head.rotation.set(.10+Math.sin(W*.5+1)*.05,-.20+sw*1.6,.10+Math.sin(W*.5)*.07);f.neck.rotation.set(.04,-.08,.04);
  const L_=o.lute||(o.lute=luteG());if(L_.parent!==f.g)f.g.add(L_);L_.position.set(.10,.60,.235);L_.rotation.set(-.08,.16+sw,PI-.34);
  L_.updateMatrixWorld();const nk=.34+.16*((Math.floor(W/PI)*7%5)/4),n=f.g.worldToLocal(L_.localToWorld(V(nk,0,.02))),b=f.g.worldToLocal(L_.localToWorld(V(-.01,.0,.07))),pl=Math.sin(W*2)*.035;
  hand(o,0,K(n.clone().add(V(-.055,-.085,.0)),V(.35,.72,.58),V(.55,.45,-.6),.62+.12*Math.sin(W*2.3)),dt,8);hand(o,1,K(b.clone().add(V(.115,.055+pl,.005)),V(-.78,-.38-pl*2,.30),V(-.25,.75,.6),.45),dt,14);
  f.feet[1].rotation.x-=Math.max(0,Math.sin(W*2))*.22;const face=f.head.children[0];if(face)face.scale.y=1-Math.max(0,Math.sin(W*.9))*Math.abs(Math.sin(W*2.1))*.016;pluck(o,W,d)}};
/* a slow pentatonic tune, made up as it goes, heard only close by; the shop's music makes room for it */
const SC=[0,2,4,7,9,12,14,16];let duckOn=false,pn=3,pb=-1;
function pluck(o,W,d){const b=Math.floor(W/(PI/2)),v=cl(1-(d-1.5)/6.5,0,1);if(b===pb)return;pb=b;if(v<=0||s.mute||Math.random()<.24)return;pn=cl(pn+((Math.random()*5)|0)-2,0,7);const f=220*Math.pow(2,SC[pn]/12);if(typeof tone=='function'){tone(f,.55,'triangle',.05*v);tone(f*2,.22,'sine',.018*v);if(b%4==0)tone(110,.7,'triangle',.035*v)}}

/* ---------- somebody asleep in an alley at night (soi.js decides where) ---------- */
const SLEEP={near:[['ยะ…อย่าเข้ามานะ ฉันกลัว','S-stay back. You are scaring me'],['อย่าไล่เลยนะ ขอนอนแค่คืนนี้','Please do not send me away. Only for tonight']],
 calm:[['…คุณไม่ได้มาไล่ใช่ไหม','…You are not here to chase me off?'],['ขอโทษที ตกใจน่ะ นึกว่ามีคนมาไล่','Sorry, I was frightened. I thought someone was sending me off'],['พรุ่งนี้จะไปหางานทำ คืนนี้ขอหลับตรงนี้ก่อน','I look for work tomorrow. Tonight I sleep here']],
 ty:[['ขอบคุณ… ไม่มีใครใจดีแบบนี้มานานแล้ว','Thank you… nobody has been this kind in a long time'],['อุ่นท้องแล้ว ขอบคุณมากนะ','That warms me. Thank you so much']]};
function sleeper(x,z,dir,seed=0){const o={d:SLEEP,x,z,yaw:dir>0?PI:0,hk:[],k:0,st:null,t:0,cd:0,cosy:1,calm:0},n=['man','lad','aunt'][seed%3],p=o.p=Shop.spawn('soi',x,z,look(n));Object.assign(p,{ctl:true,stay:true});dress(p.f,n);o.bedAt=[x,z,o.yaw];
 /* turned so that the feet are towards the street: the head lies further in */
 const g=o.g=new T.Group();g.position.set(x,0,z);g.rotation.y=o.yaw;const B=o.bg=new T.Group();B.position.z=.88;g.add(B);
 B.add(solid([...bed,...carton(.62,0,-1.15,.40,.46,.34,.15),...carton(.60,0,-.70,.34,.30,.30,-.2,0xa87c4c),...bag(-.60,0,-1.40,.17,0x4d5a6b),...bottle(-.60,0,-.95,0xbfe0ea),...mug(-.66,-.80,0xb5563f)]));
 o.blk=blanket(seed);B.add(o.blk);o.lapm=lap(seed,o.blk.material);g.add(o.lapm);S.add(g);o.run=alley;live.push(o);return o}
function alley(o,dt,d){const p=o.p,f=p.f,me=o.me,v=me&&o.lm?Math.hypot(me.x-o.lm[0],me.z-o.lm[1])/Math.max(dt,.001):0;o.lm=me?[me.x,me.z]:null;o.cd-=dt;
 const inA=me&&o.inside(me),see=inA&&d<4.2,wake=see||o.wake>0;o.wake=see?5:Math.max(0,(o.wake||0)-dt);
 /* a running stranger frightens; one who stands quietly at a distance does not */
 if(o.k<1)o.calm=0;else if(see)o.calm=cl(o.calm+(v>2.6?-dt*1.2:d<1.15&&!o.day?-dt*.5:dt*.27),0,1);
 if(rest(o,dt,wake,.30)||o.k<1){p.text=o.k<.05&&d<8?'💤':'';o.can=false;if(o.k>.02&&o.k<.5)o.hi=0;if(o.k>=.5)o.hk=o.hk;return}
 o.sitY=.13;p.top=1.42;const calm=o.calm>.75||o.day===s.day;SIT.hug(f,calm?.12:.34);o.can=calm&&d<2.3&&o.st!='wai'&&!(o.meal>0)&&!(o.glad>0);
 if(o.st=='wai'){if(o.t<=0)o.st=null;const q=ss((3.2-o.t)/.5)*ss(o.t/.5);wai(o);f.neck.rotation.x+=.22*q;f.head.rotation.x+=.26*q;mood(o,o.t>1.2?'touched':'smile');return}
 if(o.meal>0){Acts.eat(p,dt,{kind:'roll',hand:1,plate:[.14,.50,.40],cup:null,other:[-.14,.50,.34]});o.hk=[];mood(o,'happy');return}
 if(!calm){if(!o.hi){o.hi=1;p.text=L(PICK(SLEEP.near));o.said=5;ping(330,.03)}mood(o,'scared');const j=Math.sin(p.t*31)*.006;f.chest.rotation.z=j;f.chest.rotation.x+=.10;[0,1].forEach(i=>{const q=i?1:-1;hand(o,i,K(V(q*.10+j,.56,.27),V(-q*.55,.55,.45),V(-q*.3,.5,-.6),.95),dt,10)});o.told=0;
  /* only somebody who keeps standing right over them gets pushed away */o.press=d<.95?(o.press||0)+dt:0;if(o.press>2.2&&o.cd<=0){o.press=0;o.cd=3;o.push&&o.push(me)}}
 else{if(!o.told){o.told=1;p.text=L(PICK(SLEEP.calm));o.said=6}mood(o,o.glad>0?'smile':'hope');[0,1].forEach(i=>{const q=i?1:-1;hand(o,i,K(V(q*.07,.44-.03*i,.45),V(-q*.92,-.15,.25),V(0,.6,.5),.6),dt,5)})}}
function wakeUp(o){const i=live.indexOf(o);if(i>=0)live.splice(i,1);Shop.remove(o.p);S.remove(o.g);o.g.traverse(m=>{if(m.geometry){m.geometry.dispose();if(m.material!==MAT&&m.material!==MATD){m.material.map&&m.material.map.dispose();m.material.dispose()}}})}

/* ---------- putting the neighbours out ---------- */
const live=[],all=NEIGH.map(d=>{const g=HX[d.id]();g.position.set(d.x,0,d.z);g.rotation.y=d.yaw-PI/2;S.add(g);g.visible=false;const o={d,g,x:d.x,z:d.z,yaw:d.yaw,bedAt:d.bed||null,hk:[],st:null,t:0,run:neighbour,busy:BUSY[d.id]};
 if(d.bed){const b=o.bg=new T.Group();b.position.set(d.bed[0],0,d.bed[1]);b.rotation.y=d.bed[2];S.add(b);const c=new T.Group();c.position.z=.88;b.add(c);o.blk=blanket(d.bk);c.add(o.blk,solid(bed));o.lapm=lap(d.bk,o.blk.material);b.add(o.lapm);b.visible=false;o.bedM=c}return o});

all.forEach(o=>{o.g.userData.live=1;[[o.x+Math.sin(o.yaw)*.25,o.z,.5]].concat(o.d.id=='boon'?[[-48.35,-5.3,.5],[-48.26,-3.3,.55]]:[]).forEach(q=>Shop.addObst(...q))});
const show=(o,v)=>{if(v&&!o.p){const p=o.p=Shop.spawn('stay',o.x,o.z,look(o.d.id));Object.assign(p,{ctl:true,stay:true});dress(p.f,o.d.id);o.hk=[];o.k=null}else if(!v&&o.p){[o.bot,o.lute].forEach(m=>m&&m.parent&&m.parent.remove(m));Shop.remove(o.p);o.p=null;o.st=null;o.meal=0;if(o.blk){o.blk.visible=shut(hour());o.lapm.visible=false}}};
/* passers-by share too: one in three who comes close stops for a moment and leaves a coin */
let pass=0;function passer(){for(const o of all){if(!o.p||!o.p.f.g.visible||o.k!=null&&o.k<1)continue;o.by=Math.max(0,(o.by||0)-.4);for(const w of Shop.everyone){if(w.kind!='walk'||!w.path.length||w.f.k&&w.f.k.role=='kid')continue;const q=w.f.g.position,d=Math.hypot(q.x-o.x,q.z-o.z);if(d<3)o.by=1.2;if(d>2.3||w.passed===o.d.id)continue;w.passed=o.d.id;if(Math.random()>.36||o.st=='wai'||o.meal>0)continue;
  const path=w.path,done=w.done;w.path=[];w.done=null;w.face=Math.atan2(o.x-q.x,o.z-q.z);w.wait=2.4;w.text=L(PICK([['สู้ๆ นะคะ','Take care'],['ช่วยกันคนละนิด','A little from everyone'],['ไว้กินข้าวนะครับ','For a meal']]));w.hold=2.2;w.after=()=>{w.path=path;w.done=done;w.face=null};
  setTimeout(()=>{if(o.p&&!w.gone){give(o,w.f.g.position);thank(o,0,null)}},700)}}}
const pot=o=>{const f=o.p.f.g;return o.d.id=='sin'?V(o.x-.8,.05,o.z):o.d.id=='kaew'?o.g.localToWorld(V(.5,.3,0)):f.localToWorld(V(0,.35,.45))};
const give=(o,q)=>toss(V(q.x,1.05,q.z),pot(o));

/* ---------- (F): share something from the bag, or 20 baht ---------- */
const btn=document.createElement('button');btn.className='go';btn.style.display='none';let who=null;const PRICE=20;
const snack=()=>{const I=window.Hotbar&&Hotbar.inv;if(!I)return null;for(let k=0;k<I.length;k++){const x=I[k],it=Town.menu[x.t]&&Town.menu[x.t].items[x.i];if(it&&/🍗/.test(it.n[0])&&x.t!='ร้านกาแฟ')return{k,x,n:[0,1].map(q=>it.n[q].replace(/\s*🍗\+\d+/,''))}}return null};
const name=o=>o.d.n||['เขา','them'];
function share(o){if(!o||!o.can)return;const f=snack(),me=Shop.pov.p.f.g.position;if(!f&&s.money<PRICE){toast('💸 '+L(['เงินไม่พอ แต่แค่แวะคุยเขาก็ดีใจแล้ว','Not enough money, but stopping to talk already means a lot']));return}
 if(f){if(--f.x.n<=0)Hotbar.inv.splice(f.k,1);try{localStorage.setItem('pcsim_meta',JSON.stringify(Meta.state))}catch(e){}Hotbar.draw();thank(o,1,1);toast('🍱 '+L(['แบ่ง '+f.n[0]+' ให้'+name(o)[0]+'แล้ว','You shared '+f.n[1]+' with '+name(o)[1]]))}
 else{s.money-=PRICE;give(o,me);thank(o,0,0);toast('🪙 '+L(['แบ่งให้'+name(o)[0]+' ฿'+PRICE,'You gave '+name(o)[1]+' ฿'+PRICE]))}
 [523,659,784].forEach((q,i)=>ping(q,.045,i*.09));if(typeof window.save=='function')window.save();if(typeof ui=='function')ui()}
btn.onclick=()=>share(who);
setInterval(()=>{const A=$('acts');if(A&&btn.parentNode!==A)A.appendChild(btn);who=null;if(s.started&&s.view=='shop'&&Shop.pov&&!Shop.pov.dead&&$('cz').className!='on'&&!document.documentElement.dataset.back)who=live.concat(all).filter(o=>o.p&&o.can).sort((a,b)=>a.dist-b.dist)[0]||null;
 if(who&&A&&([...A.children].some(b=>b!==btn&&b.tagName=='BUTTON'&&b.style.display=='block')))who=null;   /* one key, one button: doors, carts, animals and bicycles come first */
 btn.style.display=who?'block':'none';if(who){const f=snack(),t=f?'🍱 '+L(['แบ่ง '+f.n[0]+' ให้'+name(who)[0],'Share '+f.n[1]+' with '+name(who)[1]])+' (F)':'🤝 '+L(['แบ่งให้'+name(who)[0]+' ฿'+PRICE,'Give '+name(who)[1]+' ฿'+PRICE])+' (F)';if(btn.textContent!=t)btn.textContent=t}},200);
addEventListener('keydown',e=>{if(!who||s.view!='shop'||(typeof keyName=='function'?keyName(e):e.key.toLowerCase())!='f'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName)||$('cz').className=='on')return;e.preventDefault();e.stopImmediatePropagation();share(who)},true);

/* ---------- loop ---------- */
let prev=performance.now(),cull=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-prev)/1000);prev=now;if(typeof s=='undefined'||!s.started||s.view!='shop'||document.hidden||document.documentElement.dataset.back)return;
 const c=Shop.camera.position,h=hour();if((cull-=dt)<=0){cull=.4;const low=typeof Settings!='undefined'&&Settings.st.q=='low';for(const o of all){const d=Math.hypot(c.x-o.x,c.z-o.z);o.g.visible=d<44;if(o.bg)o.bg.visible=d<44&&(shut(h)||o.k!=null&&o.k<1);const here=o.bedAt||h>=o.d.day[0]&&h<o.d.day[1];show(o,!!here&&d<(low?17:24))}passer();
  const far=Math.min(...all.filter(o=>o.d.id=='sin'&&o.p).map(o=>o.dist||99),99)<6.5;if(far!==duckOn&&typeof Music!='undefined'){duckOn=far;Music.duck=far?.25:1}}
 for(const o of all)if(o.p)frame(o,dt);for(const o of live)if(Math.hypot(c.x-o.x,c.z-o.z)<24)frame(o,dt);
 if(fly.on){fly.t+=dt/.55;const u=Math.min(1,fly.t);coin.visible=true;coin.position.lerpVectors(fly.a,fly.b,u);coin.position.y+=Math.sin(u*PI)*.35;coin.rotation.x+=dt*14;if(u>=1){fly.on=0;coin.visible=false;ping(1760,.05);ping(2349,.03,.05)}}
 const e=all[0].g.ember;if(e){const k=(h>16.8||h<7.6)?.75+.25*Math.sin(now*.006)*Math.sin(now*.0137):.22;e.material.color.setRGB(1*k,.42*k,.13*k)}}
requestAnimationFrame(loop);
return{get duck(){return duckOn?.25:1},all,live,show,sleeper,wakeUp,share,SIT,leg,foot,look,frame,shut,mood}})();
