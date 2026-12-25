/* ride.js — city bikes: four stands along the street, one bike that is really ridden.
   F (or the button) gets on and off; W pedals, S brakes, A/D steers, Shift sprints, Space rings the bell. On a phone the stick steers.
   Riding takes over Shop's walking step (shop.js povTick calls Ride.move). A bike left behind goes back to its stand by itself.
   Loads after stars.js and before perf.js. Bike space: +z forward, y up, origin on the ground under the cranks */
window.Ride=(()=>{if(typeof Shop=='undefined'||!Shop.scene||typeof Folk=='undefined')return null;
const T=THREE,S=Shop.scene,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),cz=()=>document.getElementById('cz').className=='on';
const MINT=0x5fb39a,CREAM=0xf1e6d0,TAN=0x9a6236,STEEL=0xc3c9d0,DARK=0x2a2d33,WICK=0xc8995a;

/* ---------- the model: lists of [geometry, colour] ---------- */
const tube=(pts,r,n=16,c=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,c,false),
 bar=(a,b,r,r2=r,n=9)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));return g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)},
 ring=(R,r,a=2*PI,a0=0,c=8,n=34)=>new T.TorusGeometry(R,r,c,n,a).rotateZ(a0).rotateY(-PI/2),ax=(R,w,n=16)=>new T.CylinderGeometry(R,R,w,n).rotateZ(PI/2),ball=(r,x,y,z,sx=1,sy=1,sz=1)=>new T.SphereGeometry(r,16,12).scale(sx,sy,sz).translate(x,y,z),box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const HF=[0,.30,.50],HR=[0,.30,-.46],BB=[0,.29,0],PIV=V(0,.62,.36),AXIS=V(0,.18,-.06).normalize(),GRIP=[.245,1.055,.03];
const wheel=()=>[[ring(.27,.03,2*PI,0,10,36),CREAM],[ring(.243,.011,2*PI,0,6,36),STEEL],[ax(.028,.1),STEEL],...Array.from({length:14},(_,i)=>{const a=i/14*2*PI,k=i%2?.024:-.024;return[bar([k,Math.cos(a+.3)*.024,Math.sin(a+.3)*.024],[0,Math.cos(a)*.24,Math.sin(a)*.24],.0024,.0024,4),STEEL]})];
const frame=()=>{const sh=new T.Shape();sh.moveTo(.09,0);sh.absarc(0,0,.085,0,PI/2);sh.lineTo(-.44,.045);sh.absarc(-.46,.01,.036,PI/2,PI*1.5);sh.lineTo(0,-.085);sh.absarc(0,0,.085,-PI/2,0);
 return[[bar([0,.60,.367],[0,.805,.298],.027,.027,14),MINT],[tube([[0,.64,.352],[0,.46,.235],[0,.33,.08],BB],.021),MINT],[tube([[0,.74,.32],[0,.56,.17],[0,.475,.02],[0,.50,-.075]],.017),MINT],[bar(BB,[0,.74,-.16],.019),MINT],[bar([0,.72,-.153],[0,.855,-.2],.013),STEEL],
  ...[-1,1].flatMap(q=>[[bar([q*.03,.29,-.02],[q*.055,.30,-.46],.011),MINT],[bar([q*.02,.66,-.135],[q*.055,.30,-.46],.0095),MINT],[bar([q*.052,.63,-.60],[q*.055,.31,-.46],.006),STEEL]]),
  [new T.SphereGeometry(.12,20,12).scale(.78,.34,.92).translate(0,.888,-.235),TAN],[new T.SphereGeometry(.06,14,10).scale(.7,.5,1.9).translate(0,.887,-.115),TAN],[bar([-.045,.835,-.27],[-.045,.87,-.27],.014),STEEL],[bar([.045,.835,-.27],[.045,.87,-.27],.014),STEEL],
  [ring(.318,.026,PI*.95,PI*.10,6,26).translate(...HR),CREAM],[box(.13,.012,.30,0,.655,-.50),STEEL],...[-.05,0,.05].map(x=>[box(.012,.018,.30,x,.665,-.50),STEEL]),[ball(.02,0,.60,-.775,1.3,1,.6),0xe0362c],
  [new T.ExtrudeGeometry(sh,{depth:.014,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:14}).translate(0,0,-.007).rotateY(-PI/2).translate(.058,.29,0),CREAM],[ax(.03,.1).translate(...BB),STEEL],[bar([-.045,.29,-.1],[-.13,.03,-.16],.008),DARK]]};
/* everything that turns with the handlebars */
const front=()=>{const L=[[ring(.318,.026,PI*.62,PI*.22,6,20).translate(...HF),CREAM],...[-1,1].map(q=>[tube([[q*.045,.60,.37],[q*.052,.47,.42],[q*.055,.30,.50]],.012,10),MINT]),[box(.12,.03,.05,0,.605,.367),MINT],[bar([0,.80,.30],[0,.985,.243],.015),STEEL],
  [tube([[-GRIP[0],GRIP[1],GRIP[2]-.07],[-.235,1.05,.11],[-.13,1.01,.225],[0,.99,.245],[.13,1.01,.225],[.235,1.05,.11],[GRIP[0],GRIP[1],GRIP[2]-.07]],.0105,40),STEEL],...[-1,1].map(q=>[bar([q*.247,1.056,-.045],[q*.24,1.052,.075],.0165,.0165,10),TAN]),
  [ball(.026,-.17,1.045,.19,1,.75,1),STEEL],[ball(.045,0,.80,.40,1,1,.8),STEEL],[ball(.038,0,.80,.425,1,1,.55),0xfff3c4,1.25]];
 /* wicker basket, with a duck along for the ride */
 const X=.15,Z0=.415,Z1=.645,y0=.70,y1=.915,o=.022,cor=(k,y)=>{const e=o*k;return[[-X-e,y,Z0],[X+e,y,Z0],[X+e,y,Z1+e],[-X-e,y,Z1+e]]};for(let i=0;i<6;i++){const k=i/5,c=cor(k,y0+(y1-y0)*k),r=i==5?.013:.0075;c.forEach((p,j)=>L.push([bar(p,c[(j+1)%4],r,r,6),WICK,i%2?.9:1]))}
 const a=cor(0,y0),b=cor(1,y1);for(let j=0;j<4;j++)for(let i=0;i<7;i++){const t=i/7,m=(p,q)=>p.map((v,n)=>v+(q[n]-v)*t);L.push([bar(m(a[j],a[(j+1)%4]),m(b[j],b[(j+1)%4]),.0065,.0065,5),WICK,.95])}L.push([box(X*2,.012,Z1-Z0,0,y0,(Z0+Z1)/2),WICK,.8]);
 L.push([ball(.08,0,.845,.53,1,.85,1.15),0xffd23f],[ball(.054,0,.95,.565),0xffd23f],[ball(.022,0,.942,.62,1.3,.5,1.1),0xf08a2c],[ball(.0085,-.023,.965,.61),DARK],[ball(.0085,.023,.965,.61),DARK]);return L};
const crank=()=>[[ax(.065,.012,22).translate(.05,0,0),STEEL],[ax(.018,.17),STEEL],[box(.016,.165,.026,.085,.075,0),STEEL],[box(.016,.165,.026,-.085,-.075,0),STEEL]],pedal=()=>[[box(.085,.022,.07,0,0,0),DARK]];
/* closed hands round the grips: the character's own hands have no finger bones, so these take their place while riding. arm = sleeves, for the first-person view */
const SKIN=0xf9d2bf,PINK=0xf0679b;
const fists=()=>[-1,1].flatMap(q=>{const o=(g,x,y,z)=>g.translate(q*GRIP[0]+x,GRIP[1]+y,z);return[...[.047,.024,.001,-.021].map((z,i)=>[o(new T.TorusGeometry(.0255-(i==3?.002:0),.0118-(i==3?.0015:0),8,16,PI*1.5).rotateZ(q>0?-PI*.98:PI*.48),0,0,z),SKIN,1-i*.012]),
  [o(new T.SphereGeometry(.03,16,12).scale(1.02,.62,1.45),q*.004,.024,.006),SKIN],[bar([q*(GRIP[0]-.012),GRIP[1]+.022,.03],[q*(GRIP[0]-.03),GRIP[1]-.002,.062],.0115,.0105,8),SKIN],[ball(.0112,q*(GRIP[0]-.03),GRIP[1]-.002,.062),SKIN],
  [bar([q*(GRIP[0]+.002),GRIP[1]+.026,-.012],[q*(GRIP[0]+.006),GRIP[1]+.066,-.068],.027,.0235,14),SKIN],[ball(.025,q*(GRIP[0]+.006),GRIP[1]+.066,-.068),SKIN]]});
const sleeves=()=>[-1,1].flatMap(q=>[[bar([q*.252,1.128,-.075],[q*.262,1.155,-.115],.034,.043,14),0xf7f7f9],[bar([q*.26,1.15,-.108],[q*.40,1.30,-.80],.044,.07,16),PINK]]);
const at=(L,m)=>L.map(([g,c,k])=>[g.clone().applyMatrix4(m),c,k]),mv=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
const parkedGeo=(()=>{let m;return()=>m||(m=Folk.solid([...frame(),...front(),...at(wheel(),mv(...HF)),...at(wheel(),mv(...HR)),...at(crank(),mv(...BB)),...at(pedal(),mv(.13,.44,0)),...at(pedal(),mv(-.13,.14,0))]))})();
const parked=()=>{const m=new T.Mesh(parkedGeo().geometry,parkedGeo().material);m.castShadow=m.receiveShadow=true;m.userData.live=1;return m};

/* the one that is ridden */
const G=new T.Group(),steer=new T.Group(),wf=Folk.solid(wheel()),wr=Folk.solid(wheel()),ck=Folk.solid(crank()),pd=[Folk.solid(pedal()),Folk.solid(pedal())];let fs,sl;   /* fists, sleeves */
{const f=Folk.solid(front());f.position.copy(PIV).negate();wf.position.set(HF[0]-PIV.x,HF[1]-PIV.y,HF[2]-PIV.z);steer.position.copy(PIV);steer.add(f,wf);fs=Folk.solid(fists());sl=Folk.solid(sleeves());[fs,sl].forEach(o=>{o.position.copy(f.position);o.visible=false;steer.add(o)});wr.position.set(...HR);ck.position.set(...BB);G.add(Folk.solid(frame()),steer,wr,ck,...pd)}
G.rotation.order='YXZ';G.visible=false;G.traverse(o=>o.userData.live=1);G.name='bike';S.add(G);

/* ---------- the stands ---------- */
const sob=()=>Shop.sob||[],doors=[[0,-5],...Shop.zones.map(z=>[z.x,z.fz])],clear=(x,z)=>[-.75,-.35,0,.35,.75].every(d=>!sob().some(o=>Math.hypot(o[0]-x-d,o[1]-z)<o[2]+.32))&&!sob().some(o=>{const q=Math.abs(o[1]-z);return q>.6&&q<o[2]+1.4&&Math.abs(o[0]-x)<o[2]+1})&&!doors.some(d=>Math.abs(d[0]-x)<1.1&&Math.abs(d[1]-z)<4)&&!Shop.alleys.some(a=>x>a.x0-1&&x<a.x1+1&&Math.abs(z-a.zA)<4);
const signT=(()=>{const c=document.createElement('canvas');c.width=256;c.height=320;const x=c.getContext('2d');x.fillStyle='#2f7f6b';x.beginPath();x.moveTo(30,4);x.arcTo(252,4,252,316,28);x.arcTo(252,316,4,316,28);x.arcTo(4,316,4,4,28);x.arcTo(4,4,252,4,28);x.fill();x.strokeStyle='#fdf6e6';x.lineWidth=7;x.beginPath();x.moveTo(40,16);x.arcTo(240,16,240,304,20);x.arcTo(240,304,16,304,20);x.arcTo(16,304,16,16,20);x.arcTo(16,16,240,16,20);x.stroke();
 x.lineWidth=9;x.lineCap=x.lineJoin='round';x.beginPath();x.arc(78,150,36,0,7);x.moveTo(214,150);x.arc(178,150,36,0,7);x.moveTo(78,150);x.lineTo(108,92);x.lineTo(160,92);x.lineTo(178,150);x.moveTo(108,92);x.lineTo(132,150);x.lineTo(78,150);x.moveTo(132,150);x.lineTo(160,92);x.lineTo(154,72);x.lineTo(174,68);x.moveTo(94,78);x.lineTo(120,78);x.stroke();
 x.fillStyle='#fdf6e6';x.textAlign='center';x.font='700 42px "Sign Mitr",sans-serif';x.fillText('จักรยานเมือง',128,238);x.font='700 27px "Sign Mitr",sans-serif';x.fillText('CITY BIKE',128,278);const t=new T.CanvasTexture(c);t.anisotropy=4;return t})();
const plate=new T.MeshStandardMaterial({map:signT,roughness:.6,transparent:true,alphaTest:.5}),floor=new T.MeshStandardMaterial({color:0x5fae97,roughness:.9});
const ST=[[4.7,-8.15,1],[-42,-8.15,1],[39,-8.15,-1],[12,-14.9,-1]].map(([x0,z,d])=>{let x=x0;for(let i=0;i<40&&!clear(x,z);i++)x=x0+(i%2?-1:1)*(1+(i>>1))*.25;
 const out=z>-11?-1:1,q=Folk.solid([[tube([[x-.27,0,z+out*.2],[x-.27,.42,z+out*.2],[x,.62,z+out*.2],[x+.27,.42,z+out*.2],[x+.27,0,z+out*.2]],.02,24),STEEL],[bar([x-d*.95,0,z+out*.2],[x-d*.95,1.95,z+out*.2],.024),DARK],[new T.CylinderGeometry(.09,.1,.03,18).translate(x-d*.95,.015,z+out*.2),DARK]]);q.userData.live=0;S.add(q);
 [1,-1].forEach(k=>{const p=new T.Mesh(new T.PlaneGeometry(.44,.55),plate);p.position.set(x-d*.95+k*.03,1.66,z+out*.2);p.rotation.y=k*PI/2;S.add(p)});
 const f=new T.Mesh(new T.PlaneGeometry(1.75,.62).rotateX(-PI/2),floor);f.position.set(x,.024,z);f.receiveShadow=true;S.add(f);
 Shop.addObst(x-d*.95,z+out*.2,.1);Shop.addObst(x,z+out*.2,.25);
 const m=parked();m.position.set(x,0,z);m.rotation.order='YXZ';m.rotation.set(0,d*PI/2,out*d*.07);S.add(m);return{x,z,d,m}});
if(Shop.renav)Shop.renav();

/* ---------- riding ---------- */
let on=false,v=0,h=0,st=0,ph=0,spin=0,lean=0,foot=1,home=null,stuck=0,tick=0,save=null,bump=0,fell=0;
const hero=()=>Shop.everyone.find(p=>p.f&&p.f.hero)||Shop.everyone.find(p=>p.ctl&&!p.stay)||null,pv=()=>Shop.pov&&!Shop.pov.dead?Shop.pov:null,me=()=>pv()&&pv().p.f.g.position,mine=()=>{const p=pv();return p&&(p.p.f.hero||!Hero.ready)};
const indoors=(x,z)=>(z>-5.15&&Math.abs(x)<6.1)||Shop.zones.some(Z=>{const d=(z-Z.fz)*-Z.face;return Math.abs(x-Z.x)<Z.w/2&&d>-.12&&d<Z.id+.3})||!!(window.MFC&&MFC.room&&MFC.room(x,z)),gy=(x,z)=>window.Park?Park.height(x,z):0;
const ok=(x,z)=>Shop.canStand(x,z)&&!indoors(x,z),jam=(x,z,a)=>{const s_=Math.sin(a),c=Math.cos(a),q=d=>ok(x+s_*d,z+c*d);return(q(.85)&&q(.4)&&q(0)&&Math.abs(gy(x+s_*.6,z+c*.6)-gy(x,z))<.42?0:1)+(q(-.3)?0:2)},fit=(x,z,a)=>!jam(x,z,a);   /* 1 = the front is blocked, 2 = the back is */
const bell=()=>{[0,.16].forEach(d=>{tone(2093,.22,'sine',.06,d);tone(2637,.3,'sine',.04,d+.02)});const P=me();if(P)Shop.everyone.forEach(p=>{if(p.gone||p.ctl)return;const q=p.f.g.position;if(Math.hypot(q.x-P.x,q.z-P.z)<4&&Shop.setMood)Shop.setMood(p.f,'happy')})};
function mount(x,z,a,from){const p=pv();if(!p)return false;const g=p.p.f.g;let best=null;for(const r of[0,.5,.9,1.3,1.8,2.4]){for(let k=0;k<12&&!best;k++){const q=k/12*2*PI,X=x+Math.cos(q)*r,Z=z+Math.sin(q)*r,A=[a,a+PI,a+PI/2,a-PI/2].find(b=>fit(X,Z,b));if(A!=null)best=[X,Z,A]}if(best)break}
 if(!best){toast(L(['ตรงนี้แคบไป ออกไปที่ทางเท้าก่อนนะ','Too tight here. Go out to the pavement first']));return false}
 if(home&&home!==from)home.m.visible=true;home=from||home||ST[0];home.m.visible=false;save={third:p.third,dist:p.dist};p.third=true;p.dist=3.7;p.pitch=-.14;on=true;v=st=lean=bump=fell=0;foot=1;h=p.yaw=best[2];g.position.set(best[0],gy(best[0],best[1]),best[1]);g.rotation.order='YXZ';G.visible=true;Life_(false);
 tone(520,.07,'triangle',.05);tone(780,.1,'triangle',.05,.08);if(window.Pad&&Pad.touch)document.querySelector('#pad .pjump').textContent='🔔';
 toast('🚲 '+L(window.Pad&&Pad.touch?['ดันจอยไปข้างหน้าเพื่อปั่น เอียงซ้ายขวาเพื่อเลี้ยว · 🏃 เร่ง · 🔔 กระดิ่ง','Push the stick to pedal, lean it to steer · 🏃 sprint · 🔔 bell']:['W ปั่น · S เบรก · A D เลี้ยว · Shift เร่ง · Space กระดิ่ง · F ลง','W pedal · S brake · A D steer · Shift sprint · Space bell · F get off']));ui();return true}
/* a bike standing in the street is solid, like the people */
const Life_=add=>{const m=typeof Life!='undefined'&&Life.extra;if(!m)return;const i=m.indexOf(G);if(add&&i<0)m.push(G);if(!add&&i>=0)m.splice(i,1)};
function off(crash){if(!on)return;on=false;const p=Shop.pov,g=p&&p.p.f.g;if(window.Pad)document.querySelector('#pad .pjump').textContent='⤒';
 if(g){g.rotation.order='XYZ';if(!crash){g.rotation.set(0,h,0);const x=g.position.x,z=g.position.z,q=[[1,.62],[-1,.62],[1,.9],[-1,.9]].map(([k,r])=>[x+Math.cos(h)*k*r,z-Math.sin(h)*k*r]).find(([X,Z])=>Shop.canStand(X,Z)&&!indoors(X,Z));if(q){g.position.x=q[0];g.position.z=q[1]}
   [...(p.p.f.hero?[]:[...p.p.f.legs,...(p.p.f.knees||[])])].forEach(o=>o.rotation.set(0,0,0))}if(save&&!crash){p.third=save.third;p.dist=save.dist}}
 fs.visible=sl.visible=false;if(g)['LeftHand','RightHand'].forEach(n=>{const o=bone(g,n);if(o)o.scale.setScalar(1)});fell=crash?1:0;v=0;G.rotation.z=crash?1.32:-.13;if(crash)G.position.y+=.05;steer.quaternion.setFromAxisAngle(AXIS,crash?.5:.35);Life_(!crash);tone(480,.08,'triangle',.05);ui()}
const bodies=()=>[...Shop.bodies().filter(o=>o!==G),...Shop.animals.map(a=>a.o.g)];
/* one step of riding; held = shop.js's keys */
function move(dt,held,p){const g=p.p.f.g,P=g.position,pad=window.Pad&&Pad.st,tch=pad&&pad.id!=null,dz=k=>Math.abs(k)<.14?0:k;if(pad)pad.jump=bell;
 const thr=tch?dz(-pad.y):(held.w||held.arrowup?1:0)-(held.s||held.arrowdown?1:0);let r=tch?dz(pad.x):(held.d||held.arrowright?1:0)-(held.a||held.arrowleft?1:0);
 /* no steering key: head where the player has just turned the view */
 const look=performance.now()-(p.tl||0)<650;let d=Math.atan2(Math.sin(p.yaw-h),Math.cos(p.yaw-h));if(!r&&look&&Math.abs(v)>.6)r=Math.max(-1,Math.min(1,-d*1.7));
 const slow=(s.hurt?.7:1)*(typeof Surv!='undefined'?Surv.slow:1),top=(held.shift?8:5.2)*slow;
 if(thr>0)v+=Math.min(4,(top*Math.min(1,thr*1.1)-v)*1.5)*dt;else if(thr<0){if(v>.15)v=Math.max(0,v-8*dt);else v=Math.max(-1.1,v-2.2*dt)}else v-=Math.sign(v)*Math.min(Math.abs(v),(.7+.05*v*v)*dt);
 st+=(r-st)*Math.min(1,dt*(r?6:9));const av=Math.abs(v),w=st*(av<.9?1.15:Math.min(1.75,2.5-av*.17))*(v<-.05?-1:1);
 /* turn, then roll; each only where the bike fits */
 const nh=h-w*dt;let jm=jam(P.x,P.z,h);const jn=jam(P.x,P.z,nh);if(!jn||jn==jm)h=nh;else if(r&&av<.6){const k=jn&1?-.9*dt:.9*dt,bx=P.x+Math.sin(h)*k,bz=P.z+Math.cos(h)*k;if(ok(bx,bz)){P.x=bx;P.z=bz;if(jam(bx,bz,nh)<=jn)h=nh}}   /* no room to turn: shuffle away from the wall while turning */
 jm=jam(P.x,P.z,h);
 let s_=Math.sin(h),c=Math.cos(h);const sg=Math.sign(v)||1,all=av>.02?bodies().filter(o=>Math.hypot(o.position.x-P.x,o.position.z-P.z)<2.2):[],
  /* someone close ahead, and this step would bring us closer */
  near=(X,Z,A)=>{const u=Math.sin(A)*.6*sg,w_=Math.cos(A)*.6*sg;return all.some(({position:q})=>{const e=Math.hypot(q.x-X-u,q.z-Z-w_);return e<.55&&e<Math.hypot(q.x-P.x-s_*.6*sg,q.z-P.z-c*.6*sg)})};
 if(av>.02){const nx=P.x+s_*v*dt,nz=P.z+c*v*dt,who=near(nx,nz,h),can=fit(nx,nz,h)||jm&&ok(nx,nz)&&jm==(v<0?1:2);if(can&&!who){P.x=nx;P.z=nz}
  else{if(who&&av>1.6)bell();let hit=true;for(const a of[.16,-.16,.34,-.34,.55,-.55,.8,-.8]){const A=h+a,X=P.x+Math.sin(A)*v*dt*.8,Z=P.z+Math.cos(A)*v*dt*.8;if(fit(X,Z,A)&&!near(X,Z,A)){P.x=X;P.z=Z;h+=a*Math.min(1,dt*9);v*=1-1.6*dt;hit=false;break}}   /* glance off and go round */
   if(hit){if(who)v*=Math.max(0,1-12*dt);else{if(av>2.2){tone(95,.14,'sine',.12);tone(210,.06,'square',.03);bump=.3}v=-Math.sign(v)*Math.min(1,av*.18)}}}
  s_=Math.sin(h);c=Math.cos(h)}
 if(!ok(P.x,P.z)){if((stuck+=dt)>.6){stuck=0;off();return false}}else stuck=0;
 if(!look){d=Math.atan2(Math.sin(h-p.yaw),Math.cos(h-p.yaw));p.yaw+=d*Math.min(1,dt*3.4)}
 /* body and bike */
 const go=thr>0&&v>.1;if(go)ph+=Math.min(11,2.4+av*1.05)*dt;else if(av>1.6&&(tick-=dt)<=0){tick=.6/av;tone(2600,.012,'square',.012)}
 foot+=((av<.45?1:0)-foot)*Math.min(1,dt*7);lean+=(Math.max(-.36,Math.min(.36,v*w*.085))+foot*.075-lean)*Math.min(1,dt*6);bump=Math.max(0,bump-dt);spin+=v*dt/.3;
 const yF=gy(P.x+s_*.73,P.z+c*.73),yR=gy(P.x-s_*.23,P.z-c*.23),pitch=-Math.atan2(yF-yR,.96);P.y+=((yF*.24+yR*.76)-P.y)*Math.min(1,dt*14);const j=Math.sin(ph*2)*.004*(go?1:0)+Math.sin(bump*40)*bump*.08;
 g.rotation.set(pitch,h,lean);G.position.set(P.x+s_*.23,P.y+j,P.z+c*.23);G.rotation.set(pitch,h,lean);steer.quaternion.setFromAxisAngle(AXIS,-st*Math.max(.1,.5-av*.055));wf.rotation.x=wr.rotation.x=spin;ck.rotation.x=ph;
 [1,-1].forEach((k,i)=>pd[i].position.set(k*.13,BB[1]+Math.cos(ph)*.15*k,BB[2]+Math.sin(ph)*.15*k));
 g.visible=p.third;fs.visible=!!p.p.f.hero;sl.visible=fs.visible&&!p.third;p.p.v=0;Shop.anim(p.p,dt,false,{});sit(p.p.f,g,go);g.updateMatrixWorld(true);return false}

/* the rider: legs follow the pedals, hands stay on the grips. Works on the main character's bones; others use a fixed seat pose */
const a_=V(),b_=V(),c_=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),B={};
const bone=(g,n)=>{const m=B[g.uuid]||(B[g.uuid]={});return m[n]||(m[n]=g.getObjectByName(n))};
function aim(g,n,tip,dir){const o=bone(g,n),e=bone(g,tip);if(!o||!e)return;o.updateWorldMatrix(true,true);o.getWorldPosition(a_);e.getWorldPosition(b_).sub(a_).normalize();c_.copy(dir).normalize().applyQuaternion(g.quaternion);q2.setFromUnitVectors(b_,c_);o.getWorldQuaternion(q3).premultiply(q2);o.parent.getWorldQuaternion(q1).invert();o.quaternion.copy(q3.premultiply(q1))}
const loc=(g,n)=>{const o=bone(g,n);o.updateWorldMatrix(true,false);return g.worldToLocal(o.getWorldPosition(V()))};
/* two-bone reach: where the middle joint goes, bending towards pole */
function reach(A,E,l1,l2,pole){const d=E.clone().sub(A),L_=Math.min(d.length(),(l1+l2)*.995);d.normalize();const x=(l1*l1-l2*l2+L_*L_)/(2*L_),y=Math.sqrt(Math.max(0,l1*l1-x*x)),u=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return A.clone().addScaledVector(d,x).addScaledVector(u,y)}
function sit(f,g,go){if(!f.hero||!bone(g,'LeftUpLeg')){if(f.legs){f.legs.forEach((l,i)=>l.rotation.x=-1.05-.35*Math.cos(ph+(i?0:PI)));(f.knees||[]).forEach((l,i)=>l.rotation.x=1.25+.3*Math.cos(ph+(i?0:PI)));f.arms.forEach((a,i)=>{a.rotation.x=-.85;a.rotation.z=(i?1:-1)*.12;if(a.userData.fore)a.userData.fore.rotation.x=-.3})}return}
 g.updateMatrixWorld(true);aim(g,'Spine02','Spine01',V(0,.965,.26));aim(g,'Spine','neck',V(0,.985,.17));aim(g,'neck','Head',V(0,.97,.12));aim(g,'Head','head_end',V(0,.95,.34));
 [['Left',1,0],['Right',-1,1]].forEach(([n,k,i])=>{const H=loc(g,n+'UpLeg'),K=loc(g,n+'Leg'),F=loc(g,n+'Foot');if(!B.l){B.l=[H.distanceTo(K),K.distanceTo(F)]}
  const t=V(k*.125,pd[i].position.y+.135,pd[i].position.z+.23-.05);if(i&&foot>.01)t.lerp(V(-.20,.165,.13),foot);
  const m=reach(H,t,B.l[0],B.l[1],V(k*.12,.25,1));aim(g,n+'UpLeg',n+'Leg',m.clone().sub(H));aim(g,n+'Leg',n+'Foot',t.clone().sub(loc(g,n+'Leg')));aim(g,n+'Foot',n+'ToeBase',V(k*.12,-.8,.6));
  const A=loc(g,n+'Arm'),E=loc(g,n+'ForeArm'),W=loc(g,n+'Hand');if(!B.a)B.a=[A.distanceTo(E),E.distanceTo(W)];const gr=V(k*GRIP[0],GRIP[1],GRIP[2]).sub(PIV).applyQuaternion(steer.quaternion).add(PIV);gr.z+=.23-.068;gr.y+=.068;   /* where the closed hand's wrist is */
  const e=reach(A,gr,B.a[0],B.a[1],V(k*.75,-.75,-.35));aim(g,n+'Arm',n+'ForeArm',e.clone().sub(A));aim(g,n+'ForeArm',n+'Hand',gr.clone().sub(loc(g,n+'ForeArm')));bone(g,n+'Hand').scale.setScalar(.02)})}

/* ---------- getting on and off ---------- */
const btn=document.createElement('button');btn.className='go rideb';btn.style.display='none';document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'body.riding #acts button:not(.rideb){display:none!important}'}));(document.getElementById('acts')||document.body).appendChild(btn);
let hit=null;
function look(){const P=me();if(!P||!mine())return null;if(G.visible&&!on&&Math.hypot(P.x-G.position.x,P.z-G.position.z)<1.7)return G;return ST.find(q=>q.m.visible&&Math.hypot(P.x-q.x,P.z-q.z)<1.7)||null}
function use(){if(on){off();return}const t=hit||look();if(!t)return;if(t===G)mount(G.position.x-Math.sin(G.rotation.y)*.23,G.position.z-Math.cos(G.rotation.y)*.23,G.rotation.y,home);else mount(t.x,t.z+(t.z>-11?-.9:.9),t.d*PI/2,t)}
btn.onclick=use;
const key=e=>{if(s.view!='shop'||cz()||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.code=='KeyF'&&(on||hit)){e.preventDefault();e.stopImmediatePropagation();use()}else if(on&&e.code=='Space'){e.preventDefault();e.stopImmediatePropagation();bell()}};   /* called from game.js, ahead of every other F: on the bike F always means get off */
/* the button in the bar: a bike right away, wherever you are */
function go(){if(on){off();return}if(!pv()){const p=hero();if(!p)return;Shop.enterPOV(p)}else if(!mine()){toast(L(['กลับมาเป็นตัวเอกก่อน ถึงจะปั่นได้','Switch back to the main character to ride']));return}
 const P=me(),near=ST.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!indoors(P.x,P.z)&&ok(P.x,P.z)&&mount(P.x,P.z,Shop.pov.yaw,near))return;mount(near.x,near.z+(near.z>-11?-.9:.9),near.d*PI/2,near)}
setInterval(()=>{document.body.classList.toggle('riding',on);const live=s.view=='shop'&&s.started&&!cz()&&!!pv();if(on&&(s.view!='shop'||!Shop.pov||Shop.pov.dead||!mine()))off(!!(Shop.pov&&Shop.pov.dead));
 if(G.visible&&!on){const P=me()||{x:Shop.home[0],z:Shop.home[1]};if(Math.hypot(P.x-G.position.x,P.z-G.position.z)>26){G.visible=false;Life_(false);if(home)home.m.visible=true;home=null}}
 hit=live&&!on?look():null;const t=live&&on?`🚲 ${Math.round(Math.abs(v)*3.6)} ${L(['กม./ชม. · ลงจากจักรยาน (F)','km/h · get off (F)'])}`:hit?'🚲 '+L(['ขี่จักรยาน (F)','Ride the bike (F)']):'';if(btn.dataset.t!=t){btn.dataset.t=t;btn.textContent=t;btn.style.display=t?'block':'none'}},150);
addEventListener('newshop',()=>{if(on)off();G.visible=false;Life_(false);ST.forEach(q=>q.m.visible=true);home=null});
return{key,move,go,use,mount,off,bell,ST,G,get on(){return on},get v(){return v},get h(){return h},get near(){const P=me()||{x:Shop.home[0],z:Shop.home[1]};return on?null:ST.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).map(q=>({x:q.x,z:q.z+(q.z>-11?.9:-.9)}))[0]}}})();
