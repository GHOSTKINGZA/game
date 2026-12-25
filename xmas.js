/* xmas.js — festival street: falling snow, a big decorated fir, fairy lights, a snowman, and five hidden presents a day.
   On in December (or when switched on in Menu > Backgrounds). Snow lying on roofs, trees and the road is in look.js. Loads after shop.js and before perf.js. */
(()=>{
const names={auto:['ตามเดือน (ธ.ค.)','By month (Dec)'],on:['เปิดตลอด','Always on'],off:['ปิด','Off']};
/* the switch sits with the other backgrounds */
{const D=DOCKS.theme,old=D[2];D[2]=()=>`<div class="chips-l">🎄 ${L(['เทศกาลคริสต์มาสและหิมะ','Christmas and snow'])}</div><div class="chips">${Object.keys(names).map(k=>`<button class="${Look.mode==k?'on':''}" onclick="Look.setFest('${k}')">${L(names[k])}</button>`).join('')}</div>`+old()}
if(!Look.fest||typeof Shop=='undefined')return;
const S=Shop.scene,T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),low=Settings.st.q=='low';
let seed=2026;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a),pick=a=>a[rnd()*a.length|0];
const joined=(list,mat)=>{const P=[],N=[],C=[],c=new T3.Color();for(const [geo,col,pos,rot,sc] of list){const g=geo.index?geo.toNonIndexed():geo.clone(),m=new T3.Matrix4().compose(V(...(pos||[0,0,0])),new T3.Quaternion().setFromEuler(new T3.Euler(...(rot||[0,0,0]))),V(...(sc||[1,1,1])));g.applyMatrix4(m);c.set(col);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b)}
 const G=new T3.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([k,a])=>G.setAttribute(k,new T3.Float32BufferAttribute(a,3)));const o=new T3.Mesh(G,new T3.MeshStandardMaterial(Object.assign({vertexColors:true},mat)));o.castShadow=o.receiveShadow=true;return o};
const uT={value:0},uN={value:0},uH={value:600};

/* ---------- falling snow: one draw call, moved entirely on the graphics card, wrapped round the camera ---------- */
{const n=low?1300:Settings.st.q=='high'?6000:3600,p=new Float32Array(n*3),q=new Float32Array(n*2);for(let i=0;i<n;i++){p[i*3]=rnd()*30;p[i*3+1]=rnd()*10;p[i*3+2]=rnd()*30;q[i*2]=rnd();q[i*2+1]=rnd()*6.28}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('q',new T3.BufferAttribute(q,2));
 const snow=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{T:uT,N:uN,H:uH},
  vertexShader:`attribute vec2 q;uniform float T,H;varying float A;void main(){vec3 p=position;float v=.75+q.x*.9;p.y=mod(p.y-T*v,10.);
   p.x+=sin(T*(.5+q.x*.6)+q.y)*.35+T*.28;p.z+=cos(T*(.4+q.x*.5)+q.y*2.)*.3;
   p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+15.,30.)-15.;
   vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z;
   gl_PointSize=clamp(H*(.030+.040*q.x*q.x)/max(d,.3),1.8,18.);A=(.55+.45*q.x)*smoothstep(.35,1.6,d)*(1.-smoothstep(12.,15.,d))*smoothstep(-.02,.25,p.y);
   float x=abs(p.x);bool soi=(x>30.1&&x<32.6||x>44.6&&x<48.8)&&p.z<4.1;   /* not inside the shops; down to the ground in the street, the sois and the whole park */
   if((p.z>-4.9||p.z<-18.1&&p.z>-24.5)&&!soi&&p.y<9.)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`uniform float N;varying float A;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.25,r)*A;gl_FragColor=vec4(mix(vec3(1.),vec3(.72,.8,.95),N),a*.92);}`}));
 snow.frustumCulled=false;snow.renderOrder=5;S.add(snow);if(typeof Life!='undefined')Life.raining=false}

/* ---------- glowing bulbs: every lamp of every string in one Points object ---------- */
const bulbs=[],wires=[],LC=['#ff4d4d','#ffd24d','#4dff88','#4db8ff','#ff7ad9'];
const lamp=(x,y,z,c)=>bulbs.push([x,y,z,c]);
const string=(a,b,sag,n,warm)=>{let o=null;for(let i=0;i<=n;i++){const t=i/n,p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*sag;if(o)wires.push(o.x,o.y,o.z,p.x,p.y,p.z);if(i&&i<n)lamp(p.x,p.y-.05,p.z,warm?'#ffd9a0':LC[i%5]);o=p}};
[-34,-24.2,-12.1,-2.6,9,18.2,30].forEach((x,i)=>string(V(x,5.5,-5.1),V(Math.round(x/6)*6,5.5,-17.78),1.15,26,i%2));   /* tied to the pillar between two shops, not across a window */
string(V(-6,4.12,-5.75),V(0,4.12,-5.75),.2,20,0);string(V(0,4.12,-5.75),V(6,4.12,-5.75),.2,20,0);

/* ---------- the fir ---------- */
const needles=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.lineCap='round';x.strokeStyle='#8a8a7a';x.lineWidth=5;x.beginPath();x.moveTo(64,126);x.lineTo(64,14);x.stroke();
 for(let y=118;y>8;y-=5){const w=12+(y/128)*44;for(const k of [-1,1]){x.strokeStyle=['#fff','#dcdcdc','#c4c4c4'][(y/5|0)%3];x.lineWidth=4;x.beginPath();x.moveTo(64,y);x.lineTo(64+k*w,y-14);x.stroke()}}return new T3.CanvasTexture(c)})();
const firM=new T3.MeshStandardMaterial({map:needles,vertexColors:true,alphaTest:.4,side:T3.DoubleSide,roughness:.8});
function fir(h,r){const g=new T3.Group(),P=[],N=[],C=[],U=[],tiers=9,a=V(0,0,0),b=V(0,0,0),s=V(0,0,0),n=V(0,0,0);
 for(let k=0;k<tiers;k++){const f=k/(tiers-1),y=h*(.2+.72*f),R=r*(1-f*.9),cnt=Math.round(7+(1-f)*17),len=Math.max(.34,R*.72);
  for(let i=0;i<cnt*2;i++){const an=(i+rnd()*.7)/(cnt*2)*6.283+k,inner=i%2,ca=Math.cos(an),sa=Math.sin(an),drop=.34+rnd()*.16,L0=len*(inner?.8:1)*rr(.9,1.1),r0=Math.max(0,R-L0)*(inner?.75:1),wd=L0*.36;
   a.set(ca*r0,y+(inner?.12:0),sa*r0);b.set(ca*(r0+L0),y+(inner?.12:0)-L0*drop,sa*(r0+L0));s.set(-sa*wd,rr(-.05,.05),ca*wd);n.set(ca*.75,.65,sa*.75);
   const v=(inner?.62:1)*rr(.85,1.1),col=[.13*v,.36*v,.17*v];[[a,-1,0,0],[a,1,1,0],[b,1,1,1],[a,-1,0,0],[b,1,1,1],[b,-1,0,1]].forEach(([q,u,uu,vv])=>{P.push(q.x+s.x*u,q.y+s.y*u,q.z+s.z*u);N.push(n.x,n.y,n.z);C.push(...col);U.push(uu,vv)})}}
 const G=new T3.BufferGeometry();[['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]].forEach(([k,v,q])=>G.setAttribute(k,new T3.Float32BufferAttribute(v,q)));const leaf=new T3.Mesh(G,firM);g.add(leaf);
 const ball=new T3.SphereGeometry(1,9,7,0),body=[],shine=[[new T3.CylinderGeometry(.02,.02,.01,6),'#fff',[0,h*.5,0]]];body.push([new T3.CylinderGeometry(r*.09,r*.14,h*.5,12),'#5a3c26',[0,h*.25,0]],[new T3.ConeGeometry(r*.5,h*.72,14),'#173a1f',[0,h*.56,0]],[new T3.CylinderGeometry(r*.3,r*.24,h*.12,20),'#a3262a',[0,h*.06,0]],[new T3.TorusGeometry(r*.3,r*.025,8,24),'#e8bd4a',[0,h*.12,0],[Math.PI/2,0,0]]);
 const at=(f,an,o=1)=>{const R=r*(1-f*.9)*o;return[Math.cos(an)*R,h*(.2+.72*f)-R*.2,Math.sin(an)*R]};
 for(let i=0;i<64;i++){const f=Math.pow(rnd(),1.3)*.9,p=at(f,i*2.4,1.0),q=r*rr(.035,.06);shine.push([ball,pick(['#e0262e','#f2c14e','#dfe7ee','#2f7fe0','#b03bd0']),p,null,[q,q,q]])}
 const spiral=[];for(let i=0;i<=150;i++){const f=i/150*.93;spiral.push(V(...at(f,i*.26,1.02)))}shine.push([new T3.TubeGeometry(new T3.CatmullRomCurve3(spiral),170,r*.014,4),'#f3cf69']);
 const star=new T3.Shape();for(let i=0;i<10;i++){const q=(i%2?.42:1)*r*.2,an=i*Math.PI/5;i?star.lineTo(Math.sin(an)*q,Math.cos(an)*q):star.moveTo(Math.sin(an)*q,Math.cos(an)*q)}
 const sg=new T3.ExtrudeGeometry(star,{depth:r*.03,bevelEnabled:true,bevelThickness:r*.035,bevelSize:r*.02,bevelSegments:1}),st=new T3.Mesh(sg,new T3.MeshStandardMaterial({color:0xffd34d,emissive:0xffb000,emissiveIntensity:.75,roughness:.25,metalness:.4}));st.position.set(0,h*.985,0);g.add(st);
 g.add(joined(body,{roughness:.8}),joined(shine,{roughness:.14,metalness:.55}));
 g.userData.lamps=[];for(let i=0;i<Math.round(h*26);i++){const f=Math.pow(rnd(),1.25)*.95;g.userData.lamps.push([...at(f,i*2.399,1.06),LC[i%5]])}
 return g}
const present=(w,h,d,c1,c2)=>[[new T3.BoxGeometry(w,h,d),c1,[0,h/2,0]],[new T3.BoxGeometry(w*1.02,h*1.02,d*.16),c2,[0,h/2,0]],[new T3.BoxGeometry(w*.16,h*1.02,d*1.02),c2,[0,h/2,0]],[new T3.TorusGeometry(w*.15,w*.05,8,14),c2,[-w*.14,h+w*.08,0],[0,0,.5]],[new T3.TorusGeometry(w*.15,w*.05,8,14),c2,[w*.14,h+w*.08,0],[0,0,-.5]]];
const heap=(R,n)=>{const l=[];for(let i=0;i<n;i++){const an=i/n*6.28+.4,x=Math.cos(an)*R,z=Math.sin(an)*R,w=rr(.22,.36);present(w,rr(.18,.32),w,...pick([['#c62632','#f3cf69'],['#1f7a43','#f4f1ea'],['#2a5fb8','#e6eef7'],['#f4f1ea','#c62632'],['#7a3aa8','#f3cf69']])).forEach(([g,c,p,r])=>l.push([g,c,[p[0]+x,p[1],p[2]+z],r]))}return joined(l,{roughness:.4,metalness:.1})};
function plant(x,z,h,r,gifts){const t=fir(h,r);t.position.set(x,0,z);S.add(t);t.userData.lamps.forEach(([a,b,c,k])=>lamp(x+a,b,z+c,k));if(gifts){const p=heap(r*.72,gifts);p.position.set(x,0,z);S.add(p)}return t}
/* outside, on the far pavement facing our door; a small one inside by the counter */
const TREE=[5.2,-16.55];plant(TREE[0],TREE[1],4.6,1.05,7);Shop.addObst(TREE[0],TREE[1],1.0);
plant(4.66,3.9,2.2,.62,5);Shop.addObst(4.66,3.9,.7);

/* ---------- snowman ---------- */
{const S_=new T3.SphereGeometry(1,40,28),b=new T3.SphereGeometry(1,10,8),w='#f6f9ff',red='#c62632',dk='#a01c27',coal='#15181d',MID=[.92,.3,.29],HEAD=[1.34,.21,.205],
  on=([cy,r,ry],x,y)=>r*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2-(x/r)**2)),   /* the front of a ball at x, y: what is worn lies on it */
  drape=(x0,wd,y0,y1,t,sl=0)=>{const g=new T3.BoxGeometry(wd,y0-y1,t,3,10,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=(y0+y1)/2+p.getY(i),x=x0+p.getX(i)+sl*(y0-y);p.setXYZ(i,x,y,on(MID,x,y)+t/2+p.getZ(i))}g.computeVertexNormals();return g};
 const snow=[[S_,w,[0,.36,0],null,[.42,.38,.42]],[S_,w,[0,MID[0],0],null,[.3,.29,.3]],[S_,w,[0,HEAD[0],0],null,[.21,.205,.21]],[new T3.CylinderGeometry(.15,.16,.2,28),'#20242c',[0,1.62,0]],[new T3.CylinderGeometry(.25,.25,.02,32),'#20242c',[0,1.52,0]]];
 [-1,1].forEach(k=>snow.push([new T3.CylinderGeometry(.014,.022,.52,6),'#5a3c26',[k*.46,1.05,0],[0,0,-k*1.0]],[new T3.CylinderGeometry(.008,.012,.16,5),'#5a3c26',[k*.64,1.22,.03],[.5,0,-k*.3]]));
 /* what the snow does not settle on: a scarf wound twice round the neck with two loose ends, carrot, coal */
 const l=[[new T3.CylinderGeometry(.163,.163,.05,28),red,[0,1.56,0]],[new T3.ConeGeometry(.035,.24,12),'#f08a24',[0,1.34,.3],[Math.PI/2,0,0]],[new T3.TorusGeometry(.172,.056,12,44),red,[0,1.15,0],[Math.PI/2+.05,0,0]],[new T3.TorusGeometry(.160,.044,12,44),dk,[0,1.205,.004],[Math.PI/2-.09,.05,0]],[b,red,[.105,1.14,.205],null,[.05,.052,.04]],
  [drape(.085,.082,1.14,.84,.026,-.03),dk],[drape(.125,.086,1.14,.79,.030,.10),red],[drape(.1465,.088,.905,.875,.034,.10),'#f4f1ea'],[drape(.1525,.088,.845,.815,.034,.10),'#f4f1ea']];
 [-.03,-.01,.01,.03].forEach(d=>l.push([drape(.160+d,.010,.79,.765,.016,.10),red]));
 [[-.075,1.4],[.075,1.4]].forEach(([x,y])=>l.push([b,coal,[x,y,on(HEAD,x,y)],null,[.024,.028,.016]]));[-.08,-.045,0,.045,.08].forEach((x,i)=>{const y=1.27-(2-Math.abs(i-2))*.012;l.push([b,coal,[x,y,on(HEAD,x,y)],null,[.012,.012,.012]])});[1.03,.93,.83].forEach(y=>l.push([b,coal,[-.02,y,on(MID,-.02,y)],null,[.022,.022,.016]]));
 [snow,l].forEach((q,i)=>{const m=joined(q,{roughness:i?.85:.75});if(i)m.material.defines=Object.assign({},m.material.defines,{NOSNOW:''});m.position.set(-7.0,0,-16.9);m.rotation.y=.25;S.add(m)});Shop.addObst(-7.0,-16.9,.45)}

/* build the bulbs and their wires */
{const g=new T3.BufferGeometry(),c=new T3.Color(),C=[],Q=[];bulbs.forEach(b=>{c.set(b[3]);C.push(c.r,c.g,c.b);Q.push(rnd()*6.28)});g.setAttribute('position',new T3.Float32BufferAttribute(bulbs.flatMap(b=>b.slice(0,3)),3));g.setAttribute('col',new T3.Float32BufferAttribute(C,3));g.setAttribute('q',new T3.Float32BufferAttribute(Q,1));
 const p=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{T:uT,N:uN,H:uH},vertexShader:`attribute vec3 col;attribute float q;uniform float T,N,H;varying vec3 K;varying float B;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;B=.62+.38*sin(T*2.1+q*3.);K=col;gl_PointSize=clamp(H*mix(.075,.21,N)/max(-m.z,.4),2.,46.);}`,
  fragmentShader:`uniform float N;varying vec3 K;varying float B;void main(){float r=length(gl_PointCoord-.5)*2.;float core=smoothstep(mix(.9,.34,N),mix(.55,.12,N),r),halo=pow(max(0.,1.-r),2.2)*N*.8;gl_FragColor=vec4(mix(K,vec3(1.),core*.45)*(.55+.45*B),max(core*(.6+.4*B),halo*B));}`}));p.frustumCulled=false;p.renderOrder=4;S.add(p);
 const w=new T3.BufferGeometry();w.setAttribute('position',new T3.Float32BufferAttribute(wires,3));S.add(new T3.LineSegments(w,new T3.LineBasicMaterial({color:0x1d3324})))}

/* ---------- five presents a day, hidden along the street: walk up to open. Each one teaches something small ---------- */
const FACTS=[['แรม 2 แท่งใส่ช่อง 2 กับ 4 จะวิ่งแบบ Dual Channel เร็วกว่า','Two RAM sticks in slots 2 and 4 run in faster dual channel'],['ก่อนจับชิ้นส่วน แตะโลหะที่เคสก่อน กันไฟฟ้าสถิต','Touch the metal case first to get rid of static'],['การ์ดจอเสียบช่องบนสุด เร็วที่สุด','The top slot is the fastest for a graphics card'],['สายจอต้องเสียบที่การ์ดจอ ไม่ใช่เมนบอร์ด','The display cable goes in the graphics card, not the motherboard'],['PSU ควรมีวัตต์เหลือ 20–30% จากที่เครื่องใช้','Leave 20–30% spare watts on the PSU'],['ลมเข้าด้านหน้า ออกด้านหลัง เครื่องจะเย็น','Air in at the front, out at the back'],['SSD แบบ NVMe เร็วกว่าฮาร์ดดิสก์หลายสิบเท่า','An NVMe SSD is dozens of times faster than a hard disk'],['ซิลิโคนแค่เม็ดถั่วเดียวก็พอ','A pea-sized dot of paste is enough'],['ซีพียูมีสามเหลี่ยมทองที่มุม วางให้ตรงกับซ็อกเก็ต','Match the CPU gold triangle to the socket'],['เปิด XMP/EXPO ใน BIOS แรมถึงจะวิ่งเต็มสเปค','Turn on XMP/EXPO in the BIOS for full RAM speed']];
const KEY='pcsim_gifts',MAX=5;let G={day:-1,got:[]},box=[];try{G=JSON.parse(localStorage.getItem(KEY))||G}catch(e){}
const SPOT=[[-19.5,-6.4],[-26,-16.2],[-12.2,-16.4],[12.6,-6.3],[24.4,-6.4],[17.6,-16.3],[31.3,-3.2],[-31.5,-3.1],[-37.5,-6.2],[38,-16.3],[33.5,-6.3],[-2.2,-16.7],[9,-16.2],[-8,-7.4],[21,-6.9],[-23.2,-6.2]];
const gM=joined(present(.42,.34,.42,'#d3202c','#ffd34d'),{roughness:.3,metalness:.15,emissive:0x40100a}),ringG=new T3.RingGeometry(.42,.56,32).rotateX(-Math.PI/2),ringM=new T3.MeshBasicMaterial({color:0xffc83d,transparent:true,opacity:.75,depthWrite:false});
gM.material.defines=Object.assign({},gM.material.defines,{NOSNOW:''});
function lay(){box.forEach(b=>S.remove(b.g));box=[];if(G.day!==s.day)G={day:s.day,got:[]};let q=(s.day*7919+13)%2147483647;const left=SPOT.map((p,i)=>i);for(let i=0;i<MAX;i++){q=(q*16807)%2147483647;const k=left.splice(q%left.length,1)[0];if(G.got.includes(i))continue;
  let p=SPOT[k];if(Nav.ready&&Nav.solid(p[0],p[1])){const f=Nav.free&&Nav.free(p[0],p[1]);if(f&&f.length)p=f}
  const g=new T3.Group(),m=new T3.Mesh(gM.geometry,gM.material),r=new T3.Mesh(ringG,ringM);r.position.y=.03;g.add(m,r);g.position.set(p[0],0,p[1]);S.add(g);box.push({g,m,i,x:p[0],z:p[1]})}}
function open(b){box.splice(box.indexOf(b),1);S.remove(b.g);G.got.push(b.i);try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}const n=G.got.length,win=n>=MAX,cash=100+(win?500:0);s.money+=cash;if(typeof okS=='function')okS();
 const f=FACTS[(s.day*3+b.i)%FACTS.length];modal(`<h2>🎁 ${L(['เจอของขวัญ!','You found a present!'])} ${n}/${MAX}</h2><div class="speech">💡 ${L(f)}</div><p class="center"><b>+${baht(cash)}</b>${win?' · 🎄 '+L(['ครบ 5 กล่องแล้ว! โบนัส ฿500','All five! ฿500 bonus']):''}</p><div class="center"><button class="go" onclick="unmodal()">${L(['เย้! ไปต่อ','Yay! Go on'])}</button></div>`);save();ui()}
window.Gifts={max:MAX,get got(){return G.got.length},get left(){return box}};

let last=performance.now(),day=-1;
setInterval(()=>{const now=performance.now();last=now;if(!s.started||s.view!='shop')return;if(typeof Life!='undefined'&&Life.raining)Life.raining=false;if(day!==s.day&&Nav.ready){day=s.day;lay()}
 const p=Shop.pov&&!Shop.pov.dead&&Shop.pov.p.f.g.position;if(p&&document.getElementById('cz').className!='on'){const b=box.find(b=>Math.hypot(b.x-p.x,b.z-p.z)<.95);if(b)open(b)}},150);
/* per frame: only uniforms and the few presents */
const _f=Shop.frame;Shop.frame=function(){const t=performance.now()/1000;uT.value=t%3600;uN.value=Look.night||0;uH.value=ren.domElement.height*1.3;for(const b of box){b.m.position.y=.1+Math.abs(Math.sin(t*2.2+b.i))*.12;b.m.rotation.y=t*.8+b.i}ringM.opacity=.45+.35*Math.sin(t*3);return _f.apply(this,arguments)};
})();
