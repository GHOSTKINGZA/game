/* acts.js — what people do with their hands: eat, drink, carry a tray, cook, hold on.
   Everything is laid over the ordinary pose (Shop.anim first, then a call here), in the person's own space: x to the right hand side (+), y up, +z ahead.
   reach() bends an arm until the wrist is at a point; orient() turns the hand (d = where the fingers point, z = where the thumb points);
   Folk.grip closes the fingers. Things held hang on the hand bone. Loads after folk.js, before shop.js */
const Acts=(()=>{const T=THREE,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),A1=.28,A2=.255,PALM=.088;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
const t_=V(),u_=V(),e_=V(),f_=V(),x_=V(),y_=V(),z_=V(),m_=new T.Matrix4(),q_=new T.Quaternion(),q2=new T.Quaternion();
/* wrist of arm i (0 left, 1 right) to p (person space); the elbow bends towards pole */
function reach(f,i,p,w=1,px=.75,py=-1,pz=-.25){const a=f.arms[i],fo=a.userData.fore,ch=a.parent,s=i?1:-1;f.g.updateWorldMatrix(true,false);ch.updateWorldMatrix(true,false);
 t_.copy(p);f.g.localToWorld(t_);ch.worldToLocal(t_).sub(a.position);const d=cl(t_.length(),.1,A1+A2-.003);t_.normalize();
 const x=(A1*A1-A2*A2+d*d)/(2*d),y=Math.sqrt(Math.max(0,A1*A1-x*x));u_.set(px*s,py,pz);u_.addScaledVector(t_,-u_.dot(t_)).normalize();
 e_.copy(t_).multiplyScalar(x).addScaledVector(u_,y);f_.copy(t_).multiplyScalar(d).sub(e_).normalize();e_.normalize();const c=cl(e_.dot(f_),-1,1);
 y_.copy(e_).negate();z_.copy(f_).addScaledVector(e_,-c);if(z_.lengthSq()<1e-6)z_.copy(u_).negate();z_.normalize();x_.crossVectors(y_,z_);
 q_.setFromRotationMatrix(m_.makeBasis(x_,y_,z_));a.quaternion.slerp(q_,w);fo.rotation.set(lp(fo.rotation.x,-Math.acos(c),w),0,lp(fo.rotation.z,0,w))}
function orient(f,i,d,z,w=1){const h=f.hands[i];y_.copy(d).normalize().negate();z_.copy(z).addScaledVector(y_,-z.dot(y_)).normalize();x_.crossVectors(y_,z_);q_.setFromRotationMatrix(m_.makeBasis(x_,y_,z_));
 h.parent.updateWorldMatrix(true,false);f.g.getWorldQuaternion(q2);q_.premultiply(q2);h.parent.getWorldQuaternion(q2).invert();h.quaternion.slerp(q_.premultiply(q2),w)}
const here=(f,o,x=0,y=0,z=0)=>{o.updateWorldMatrix(true,false);return f.g.worldToLocal(o.localToWorld(V(x,y,z)))};
const mouth=f=>here(f,f.head,0,-.072,.165),chest=f=>{const a=here(f,f.arms[0]),b=here(f,f.arms[1]);return a.add(b).multiplyScalar(.5)};

/* ---------- things to hold: origin in the closed palm, z = out past the thumb, -y = out past the fingertips ---------- */
const cy=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),az=g=>g.rotateX(PI/2),crust=(r,k)=>{const g=new T.SphereGeometry(r,16,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,q=1+k*Math.sin(x*9+z*7)*Math.cos(y*8)+k*.6*Math.sin(z*17+y*5);p.setXYZ(i,x*r*q,y*r*q,z*r*q)}g.computeVertexNormals();return g};
const rod=(a,b,r,r2=r)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=cy(r2,r,d.length(),7);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));return g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};
const ITEM={
 drum:()=>[[az(cy(.0085,.0105,.12)).translate(0,0,.005),0xf6ead2],[new T.SphereGeometry(.0135,10,8).translate(0,.007,-.055),0xf6ead2],[new T.SphereGeometry(.0135,10,8).translate(0,-.007,-.055),0xf6ead2],[crust(1,.07).scale(.036,.036,.054).translate(0,0,.108),0xc4752a]],
 skewer:()=>[[az(cy(.0032,.0032,.27,6)).translate(0,0,.055),0xe9d3a4],...[0,1,2,3].map(i=>[crust(1,.10).scale(.021,.018,.02).translate(0,0,.068+i*.034),i%2?0x8f4a22:0xa65a2a])],
 melon:()=>[[az(cy(.0035,.0035,.12,6)).translate(0,0,.01),0xe9d3a4],[new T.CylinderGeometry(.075,.075,.02,20,1,false,PI*.72,PI*.56).rotateX(0).translate(0,0,.146),0xf0525a],[new T.CylinderGeometry(.081,.081,.021,20,1,true,PI*.72,PI*.56).translate(0,0,.146),0x3f9a4d]],
 cup:()=>[[az(cy(.037,.029,.105,20)).translate(0,0,.012),0xf6762c],[az(cy(.0385,.0385,.007,20)).translate(0,0,.067),0xffffff],[az(cy(.0325,.031,.04,20)).translate(0,0,.012).scale(1.09,1.09,1),0xfff3e0],[rod([0,0,.06],[0,.012,.135],.0034),0xe23b3b]],
 mug:()=>[[az(cy(.034,.032,.075,20)).translate(0,0,.01),0xfdf8ee],[az(cy(.0295,.0295,.004,20)).translate(0,0,.0475),0x5a3a22]],
 fries:()=>[[rod([.004,-.01,0],[.006,-.085,.006],.0042),0xf7c948],[rod([-.004,-.012,.004],[-.004,-.075,.012],.0042),0xf2bd3a]],
 sticks:()=>[[rod([.004,.075,.012],[.002,-.165,.002],.0036,.0026),0x9a3324],[rod([-.004,.075,-.004],[-.002,-.165,.004],.0036,.0026),0x9a3324]],
 noodle:()=>[-.007,-.002,.003,.008].map((x,i)=>[new T.TubeGeometry(new T.CatmullRomCurve3([0,1,2,3,4].map(k=>V(x+Math.sin(k*1.7+i)*.004,-k*.04,Math.cos(k*1.3+i*2)*.004))),10,.0026,5,false),0xfbe9b0]),
 tongs:()=>[-1,1].map(q=>[rod([q*.004,.03,0],[q*.014,-.21,0],.0042),0xc7ccd4]),
 fan:()=>[[rod([0,0,-.05],[0,0,.07],.006),0xb98a4a],[new T.CylinderGeometry(.095,.095,.006,24).scale(1,1,.92).translate(0,0,.15),0xd9b06a],[new T.TorusGeometry(.093,.006,6,26).rotateX(PI/2).scale(1,1,.92).translate(0,0,.15),0xa8743a]],
 /* standing on the table: origin on the table top */
 cupS:()=>ITEM.cup().map(([g,c])=>[g.rotateX(-PI/2).translate(0,.0415,0),c]),mugS:()=>ITEM.mug().map(([g,c])=>[g.rotateX(-PI/2).translate(0,.0285,0),c]),
 meal:()=>[[new T.CylinderGeometry(.112,.07,.024,24).translate(0,.012,0),0xf6f2ea],...Array.from({length:12},(_,i)=>[new T.BoxGeometry(.012,.012,.075).rotateY(i*1.9).translate(-.045+.02*Math.sin(i*2.3),.03+i*.003,.02*Math.cos(i*3.1)),i%2?0xf6c044:0xe9a92c]),[crust(1,.08).scale(.03,.028,.044).translate(.045,.045,.02),0xc4752a],[crust(1,.08).scale(.028,.026,.04).translate(.05,.045,-.035),0xb5681f]],
 bowl:()=>[[new T.LatheGeometry([[.035,0],[.04,.006],[.075,.04],[.092,.078],[.088,.08],[.07,.045],[.0,.03]].map(p=>new T.Vector2(...p)),26),0xf3ede0],[new T.TorusGeometry(.0905,.0035,6,28).rotateX(PI/2).translate(0,.078,0),0xc23b2e],[new T.CylinderGeometry(.08,.08,.004,24).translate(0,.062,0),0xb8742e],...Array.from({length:7},(_,i)=>[new T.TorusGeometry(.018+.006*(i%3),.0032,5,14).rotateX(PI/2+.25*Math.sin(i)).translate(.032*Math.cos(i*2.4),.0655,.032*Math.sin(i*2.4)),0xfbe9b0]),...[[.04,.03,0x4f9a3c],[-.045,.01,0x5fae48],[.0,-.05,0x4f9a3c]].map(([x,z,c])=>[new T.SphereGeometry(.012,8,6).scale(1.3,.4,1).translate(x,.067,z),c]),...[[-.02,.045],[.05,-.02]].map(([x,z])=>[new T.SphereGeometry(.0145,12,8).translate(x,.066,z),0xa9663a])],
 knife:()=>[[az(cy(.011,.012,.1,10)).translate(0,0,-.005),0x3a2a22],[new T.BoxGeometry(.003,.042,.15).translate(0,-.012,.12),0xdfe4ea]]};
const GEO={};const make=n=>{const m=Folk.solid(ITEM[n]());return m};
function hold(f,i,n){const k=f.held||(f.held=[null,null]);if(k[i]&&k[i].name===n)return k[i];if(k[i]){k[i].visible=false;k[i].parent&&k[i].parent.remove(k[i]);k[i]=null}if(!n)return null;const src=GEO[n]||(GEO[n]=make(n)),m=new T.Mesh(src.geometry,src.material);src.geometry.userData.shared=1;
 m.name=n;m.castShadow=true;m.userData.live=1;m.position.set((i?-1:1)*(/cup|mug/.test(n)?.046:/sticks|fries|tongs/.test(n)?.02:.028),-PALM-(/sticks|fries|tongs/.test(n)?.03:0),.004);f.hands[i].add(m);k[i]=m;return m}

/* ---------- key poses of one hand: w wrist, d fingers, z thumb, g grip ---------- */
const K=(w,d,z,g)=>({w,d:d.normalize(),z:z.normalize(),g});
const mix=(a,b,t)=>({w:a.w.clone().lerp(b.w,t),d:a.d.clone().lerp(b.d,t),z:a.z.clone().lerp(b.z,t),g:lp(a.g,b.g,t)});
const set=(p,i,k,w=1)=>{const f=p.f;reach(f,i,k.w,w);orient(f,i,k.d,k.z,w);Folk.grip(f,i,k.g,w>.98?.5:w*.3)};
/* a list of [time 0–1, pose] played with eased steps */
const play=(L,u)=>{let i=0;while(i<L.length-2&&u>=L[i+1][0])i++;const [a,A]=L[i],[b,B]=L[i+1];return mix(A,B,ss((u-a)/(b-a||1)))};
const POSE={
 /* resting on the table or, standing, in front of the body */
 rest:(s,c,at)=>K(at?V(at[0],at[1]+.035,at[2]-.05):c.clone().add(V(s*.15,-.30,.24)),V(-s*.45,-.12,.9),V(-s*.35,.9,.1),.35),
 /* a thing in the fist, held up in front of the chest */
 hold:(s,c)=>K(c.clone().add(V(s*.115,-.235,.27)),V(-s*.45,.72,.5),V(-s*.2,.45,-.6),1),
 /* its end at the lips */
 bite:(s,m,l)=>{const z=V(-s*.22,.30,-.92).normalize(),d=V(-s*.55,.82,.18);d.addScaledVector(z,-d.dot(z)).normalize();return K(m.clone().addScaledVector(z,-l).addScaledVector(d,-PALM),d,z,1)},
 /* open hand over the plate */
 plate:(s,at)=>K(V(at[0],at[1]+.115,at[2]-.075),V(-s*.15,-.62,.75),V(-s*.7,.5,.4),.35),
 /* chopsticks, fries: the tip at a point */
 tip:(at,d,l,g=.62)=>{d.normalize();return K(at.clone().addScaledVector(d,-(PALM+.03+l)),d,V(0,1,.35),g)},
 cup0:(s,at)=>K(V(at[0]+s*.05,at[1]+.055,at[2]-.085),V(-s*.12,-.05,1),V(0,1,0),.72),
 cup1:(s,m)=>{const z=V(0,.80,-.60).normalize(),d=V(-s*.72,.36,.42);d.addScaledVector(z,-d.dot(z)).normalize();return K(m.clone().add(V(0,-.02,.012)).addScaledVector(z,-.132).add(V(s*.046,0,.0)).addScaledVector(d,-PALM),d,z,.72)}};
const LEN={drum:.135,skewer:.155,melon:.155};

/* eat: o = {kind, hand 0/1, plate [x,y,z], cup [x,y,z] or null, other [x,y,z] for the resting hand, w 0–1}. The state lives in p.eat */
function eat(p,dt,o){const f=p.f,E=p.eat||(p.eat={t:Math.random()*.9,n:(Math.random()*3)|0,k:'eat',b:0}),i=o.hand==null?1:o.hand,j=1-i,s=i?1:-1,w=o.w==null?1:o.w,kind=o.kind,stick=kind=='noodle'||kind=='fries',LT=E.k=='drink'?4.6:E.k=='take'?2.4:stick?5.2:6.4;
 E.t+=dt/LT*(E.v||(E.v=.85+Math.random()*.3));if(E.t>=1){E.t%=1;E.n++;if(kind=='coffee')E.k=E.n%2?'drink':'eat';else if(E.k=='eat'){E.b++;E.k=o.cup&&E.n%4==3?'drink':!stick&&E.b>2?'take':'eat'}else{if(E.k=='take')E.b=0;E.k='eat'}}
 const u=E.t,bump=(a,b,c,d)=>ss((u-a)/(b-a))*(1-ss((u-c)/(d-c)));let nod=0,lean=0,chew=0,back=0;
 if(E.k=='drink')back=bump(.36,.46,.62,.72);else if(kind=='noodle'){lean=bump(.34,.45,.62,.74);chew=u>.64?1:0}else if(kind=='fries'){nod=bump(.34,.39,.42,.48);chew=u>.47?1:0}else if(E.k=='take')chew=.6;else if(kind!='coffee'){nod=bump(.13,.18,.24,.31);chew=u>.33&&u<.9?1:0}
 /* back and head first; the hands then go to where the mouth really is */
 const hd=f.head.rotation;f.body.rotation.x=lp(f.body.rotation.x,(o.table?.07:.02)+lean*.26+nod*.05-back*.05,w);hd.x=lp(hd.x,(o.table?.12:.03)*(1-back)+lean*.20+nod*.16-back*.22+(chew?Math.sin(p.t*10.5)*.018*chew:0),w);{const k=1-Math.max(lean,nod,back)*w;hd.y*=k;hd.z*=k}
 const face=f.head.children[0];if(face)face.scale.set(1+chew*w*Math.sin(p.t*10.5)*.012,1-chew*w*Math.abs(Math.sin(p.t*5.2))*.014,1);
 const c=chest(f),m=mouth(f),rest=POSE.rest(-s,c,o.other);let A,Bk=rest;
 if(E.k=='drink'){const r0=K(V(o.cup[0],o.cup[1]+.12,o.cup[2]-.10),V(s*.12,-.3,.9),V(0,1,0),.15),a=POSE.cup0(-s,o.cup),b=POSE.cup1(-s,m);Bk=play([[0,rest],[.12,r0],[.2,a],[.4,b],[.66,b],[.86,a],[.93,r0],[1,rest]],u);
  hold(f,j,u>.18&&u<.88?(o.mug?'mug':'cup'):null);A=kind=='coffee'?POSE.rest(s,c,[-o.other[0],o.other[1],o.other[2]]):stick?POSE.tip(V(...o.plate).add(V(0,.10,0)),V(-s*.3,-.8,.5),.135):POSE.hold(s,c);if(kind=='fries')hold(f,i,null)}
 else if(kind=='coffee')hold(f,j,null),A=POSE.rest(s,c,[-o.other[0],o.other[1],o.other[2]]);
 else{hold(f,j,null);
  if(kind=='noodle'){const bowl=V(...o.plate),d0=()=>V(-s*.28,-.86,.42),a=POSE.tip(bowl.clone().add(V(Math.sin(p.t*7)*.014,.035,Math.cos(p.t*5.5)*.012)),d0(),.135),l=POSE.tip(bowl.clone().add(V(0,.21,0)),d0(),.135),b=POSE.tip(m.clone().add(V(0,0,.004)),V(-s*.66,.10,-.62),.135);
   A=play([[0,a],[.16,a],[.30,l],[.44,b],[.62,b],[.76,l],[.86,a],[1,a]],u)}
  else if(kind=='fries'){const pl=V(...o.plate),a=POSE.tip(pl.add(V(0,.02,0)),V(-s*.2,-.85,.5),.045,.5),h=K(c.clone().add(V(s*.10,-.24,.26)),V(-s*.5,.35,.6),V(-s*.1,.9,0),.6),b=POSE.tip(m.clone(),V(-s*.62,.30,-.60),.045,.62);A=play([[0,h],[.12,a],[.2,a],[.36,b],[.44,b],[.56,h],[1,h]],u);hold(f,i,'fries').visible=u>.17&&u<.42}
  else{const h=POSE.hold(s,c),q=hold(f,i,kind);
   if(E.k=='take'&&o.plate){const a=POSE.plate(s,o.plate),a1=Object.assign({},a,{g:1});A=play([[0,h],[.34,a],[.46,a1],[.8,h],[1,h]],u);q.visible=u<.3||u>.42;if(u>.42)E.b=0}
   else{A=play([[0,h],[.16,POSE.bite(s,m,(LEN[kind]||.14)*(1-.08*E.b))],[.27,POSE.bite(s,m,(LEN[kind]||.14)*(1-.08*E.b)-.01)],[.40,h],[1,h]],u);q.visible=true}
   q.scale.set(1,1,1-.10*E.b)}}
 if(kind=='noodle')hold(f,i,'sticks');
 /* what stands on the table in front of them */
 if(o.ware){if(!E.ware){E.ware=[[kind=='noodle'?'bowl':o.mug?null:'meal',o.plate],[o.cup?(o.mug?'mugS':'cupS'):null,o.cup]].map(([n,q])=>{if(!n)return null;const g=GEO[n]||(GEO[n]=make(n)),x=new T.Mesh(g.geometry,g.material);g.geometry.userData.shared=1;x.userData.live=1;x.position.set(...q);x.castShadow=x.receiveShadow=true;f.g.add(x);return x})}if(E.ware[1])E.ware[1].visible=!(E.k=='drink'&&u>.18&&u<.88)}
 set(p,i,A,w);set(p,j,Bk,w);p.grip=[0,0];p.grip[i]=A.g;p.grip[j]=Bk.g;
 /* noodles hang from the chopsticks and are slurped up */
 if(kind=='noodle'){const n=E.nd||(E.nd=(()=>{const g=GEO.noodle||(GEO.noodle=make('noodle')),q=new T.Mesh(g.geometry,g.material);g.geometry.userData.shared=1;q.userData.live=1;f.g.add(q);return q})());n.visible=E.k!='drink'&&u>.2&&u<.61&&w>.9;
  if(n.visible){const q=here(f,f.held[i],0,-.16,.003),L_=cl(q.y-V(...o.plate).y-.03,.02,.16);n.position.copy(q);n.scale.set(1.1,(u<.44?L_:lp(.16,.015,ss((u-.44)/.17)))/.16,1.1)}}}
/* put everything down again */
function stop(p){const f=p.f;if(!f||!f.fingers||!(p.eat||p.cook||f.held))return;p.cook=null;hold(f,0,null);hold(f,1,null);p.grip=null;if(p.eat)[p.eat.nd,...(p.eat.ware||[])].forEach(o=>o&&f.g.remove(o));p.eat=null;const face=f.head.children[0];if(face)face.scale.set(1,1,1)}

/* both hands flat under a tray. at = tray centre in person space, hw = half its width */
function tray(p,at,hw=.23,w=1){[0,1].forEach(i=>{const s=i?1:-1;set(p,i,K(V(at[0]+s*(hw-.055),at[1]-.047,at[2]-.105),V(-s*.12,.02,1),V(s,.05,0),.12),w)});p.grip=[.12,.12]}
/* an empty tray under one arm: held by its lower edge */
function tuck(p,i,at,w=1){const s=i?1:-1;p.grip=[.25,.25];set(p,i,K(V(at[0]+s*.035,at[1]+.075,at[2]),V(-s*.1,-1,.05),V(0,.1,1),.55),w)}

/* behind a stall: tongs (or a knife) in the right hand, a fan (or nothing) in the left. at = middle of the food, person space */
function cook(p,dt,o){const f=p.f,C=p.cook||(p.cook={t:Math.random()*9,x:0,x0:0,n:0,u:0});C.u+=dt/(o.knife?.62:1.5);if(C.u>=1){C.u=0;C.n++;C.x0=C.x;C.x=(Math.random()-.5)*(o.wide||.7)}
 const x=lp(C.x0,C.x,ss(C.u/.45)),k=o.knife,d=k?V(-.12,-.25,.95):V(-.12,-.80,.58);d.normalize();
 if(k){const cut=Math.abs(Math.sin(C.u*PI*2)),busy=C.n%7<5;const at=V(o.at[0]+.06,o.at[1]+.055+(busy?cut*.05:.10),o.at[2]-.02);hold(f,1,'knife');set(p,1,K(at.clone().addScaledVector(d,-PALM).add(V(0,.02,-.06)),d,V(-.05,.42,.9),1));set(p,0,K(V(o.at[0]-.10,o.at[1]+.05,o.at[2]-.10),V(.35,-.45,.8),V(.8,.5,.1),.45))}
 else{const dip=Math.sin(cl((C.u-.45)/.55,0,1)*PI),at=V(o.at[0]+x,o.at[1]+.10-dip*.085,o.at[2]+Math.sin(C.n*2.1)*.05);hold(f,1,'tongs');set(p,1,K(at.clone().addScaledVector(d,-(PALM+.03+.18)),d.clone().add(V(0,Math.sin(C.u*PI)*.05,0)),V(-.6,.6,.45),.72));
  if(o.fan){hold(f,0,'fan');const a=Math.sin(p.t*9)*.42;set(p,0,K(V(o.at[0]-.27,o.at[1]+.16,o.at[2]-.17),V(.55,-.1+a*.5,.75),V(.15,.75,.62+a),1))}else set(p,0,K(V(o.at[0]-.25,o.at[1]+.03,o.at[2]-.20),V(.25,-.3,.9),V(.8,.55,.1),.3))}
 f.head.rotation.x=lp(f.head.rotation.x,.20,.12);f.head.rotation.y=lp(f.head.rotation.y,x*.55,.12)}
/* sitting: hips at height y, thighs level, feet down */
function seat(f,y,w=1){const h=f.g.scale.y||1,v=1-w;f.hips.position.x*=v;f.hips.position.y=lp(f.hips.position.y,y/h,w);[f.hips,f.body,f.chest].forEach(b=>{b.rotation.y*=v;b.rotation.z*=v});f.legs.forEach((l,i)=>{l.rotation.set(lp(l.rotation.x,-1.5,w),l.rotation.y*v,lp(l.rotation.z,(i?1:-1)*.07,w));f.knees[i].rotation.x=lp(f.knees[i].rotation.x,1.48,w);f.feet[i].rotation.x=lp(f.feet[i].rotation.x,.02,w)});f.body.rotation.x=lp(f.body.rotation.x,.06,w)}
return{reach,orient,hold,eat,stop,tray,tuck,cook,seat,set,K,V,mouth,chest,ITEM}})();
