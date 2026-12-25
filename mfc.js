/* mfc.js — the hidden fried-chicken stall "MFC" at the end of Soi 1. The owner beckons you over, and the stall's own song grows louder as you get close.
   Song: a file named mfc.mp3 next to index.html if there is one, otherwise a short tune made here. Loads after hotbar.js / survival.js. */
(()=>{if(typeof Shop=='undefined'||!Shop.alleys||!Shop.alleys[0])return;
const A=Shop.alleys[0],S=Shop.scene,cx=(A.x0+A.x1)/2,zc=A.zB-1.55,T3=THREE,W=A.x1-A.x0;
const g=new T3.Group();g.position.set(cx,0,zc);S.add(g);   /* local: +z = behind the counter, -z = the customer side */
const M=(c,o={})=>new T3.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.05},o)),bx=(w,h,d,m,x,y,z)=>{const b=new T3.Mesh(new T3.BoxGeometry(w,h,d),typeof m=='number'?M(m):m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;g.add(b);return b};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.anisotropy=4;return t},pl=(w,h,t,x,y,z)=>{const p=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:t,transparent:true}));p.position.set(x,y,z);p.rotation.y=Math.PI;g.add(p);return p};
const teal=M(0x0f766e,{roughness:.35}),orange=M(0xf08a24,{roughness:.35}),steel=M(0xcfd6dd,{metalness:.75,roughness:.25}),wood=M(0x7a4a2a,{roughness:.6}),cream=M(0xfff1d6);
/* counter, heated cabinet, back wall */
bx(W-.1,.92,.5,teal,0,.46,0);bx(W-.06,.06,.62,wood,0,.95,-.02);bx(W-.2,.1,.02,orange,0,.72,-.265);bx(W-.2,.05,.02,cream,0,.58,-.265);
bx(W-.04,2.5,.06,M(0xffe2b0,{roughness:.8}),0,1.25,1.4);
bx(1.0,.05,.42,steel,-.5,1.0,.02);bx(1.0,.05,.42,steel,-.5,1.5,.02);[[-.98,-.17],[-.02,-.17],[-.98,.21],[-.02,.21]].forEach(([x,z])=>bx(.035,.5,.035,steel,x,1.25,z));
{const gl=new T3.Mesh(new T3.PlaneGeometry(.94,.46),new T3.MeshStandardMaterial({color:0xdff3ff,transparent:true,opacity:.16,roughness:.05,metalness:.2,depthWrite:false}));gl.position.set(-.5,1.25,-.18);gl.rotation.y=Math.PI;g.add(gl)}
/* fried chicken: drumsticks and pieces, crisp golden crust */
const crust=(()=>{const q=new T3.SphereGeometry(1,20,14),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.10*Math.sin(x*9+z*7)*Math.cos(y*8)+.06*Math.sin(z*17+y*5);p.setXYZ(i,x*k,y*k,z*k)}q.computeVertexNormals();return q})(),gold=[M(0xc9782a,{roughness:.55}),M(0xb5631c,{roughness:.55}),M(0xd98d3a,{roughness:.55})],bone=M(0xf7efe0);
const drum=(x,y,z,r,k=1)=>{const d=new T3.Group(),m=new T3.Mesh(crust,gold[(Math.abs(x*31+z*17)*10|0)%3]);m.scale.set(.06*k,.082*k,.055*k);const b=new T3.Mesh(new T3.CylinderGeometry(.011*k,.013*k,.10*k,8),bone);b.position.y=-.11*k;const n=new T3.Mesh(new T3.SphereGeometry(.018*k,8,6),bone);n.position.y=-.16*k;d.add(m,b,n);d.position.set(x,y,z);d.rotation.set(...r);g.add(d);return d};
for(let r=0;r<2;r++)for(let i=0;i<7;i++)drum(-.88+i*.127,1.085+r*.075,-.02+r*.06,[1.35,i*.9,.4*(i%3-1)]);
bx(.9,.012,.36,M(0xffb347,{emissive:0xff8a1f,emissiveIntensity:.55}),-.5,1.465,.02);
/* bucket on the counter + sauce bottles */
{const bt=cv(256,160,(c,w,h)=>{c.fillStyle='#0f766e';c.fillRect(0,0,w,h);c.fillStyle='#fff1d6';c.fillRect(0,h*.2,w,h*.6);for(let k=0;k<2;k++){c.fillStyle='#d9480f';c.font='900 54px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('MFC',64+k*128,h/2+3)}}),b=new T3.Mesh(new T3.CylinderGeometry(.17,.125,.27,24,1,true),new T3.MeshStandardMaterial({map:bt,roughness:.5,side:T3.DoubleSide}));b.position.set(.42,1.115,-.05);g.add(b);[[0,.05,0],[.07,.03,.05],[-.07,.04,.04],[.02,.03,-.08],[-.06,.05,-.05]].forEach(([x,y,z],i)=>drum(.42+x,1.25+y,-.05+z,[2.6+i*.3,i,.4]));
 [[.78,0xc62632],[.9,0xf2c14e]].forEach(([x,c])=>{const q=new T3.Mesh(new T3.CylinderGeometry(.035,.04,.15,16),M(c,{roughness:.3}));q.position.set(x,1.055,-.08);const n=new T3.Mesh(new T3.ConeGeometry(.022,.06,12),M(c,{roughness:.3}));n.position.set(x,1.16,-.08);g.add(q,n)})}
/* neon sign: our own chicken, own colours */
const sign=cv(1024,400,(c,w,h)=>{c.fillStyle='#0b2b2a';c.beginPath();c.roundRect?c.roundRect(8,8,w-16,h-16,70):c.rect(8,8,w-16,h-16);c.fill();c.lineWidth=12;c.strokeStyle='#ffb347';c.shadowColor='#ff8a1f';c.shadowBlur=34;c.stroke();
 c.textAlign='center';c.textBaseline='middle';c.font='900 220px "Sign Mitr",sans-serif';c.fillStyle='#fff3d6';c.shadowColor='#ff6a1f';c.shadowBlur=44;c.fillText('MFC',620,160);c.shadowBlur=16;c.font='bold 74px "Sign Mitr",sans-serif';c.fillStyle='#ffd28a';c.fillText('ไก่ทอดลับ ซอย 1',620,316);c.shadowBlur=0;
 c.save();c.translate(190,205);c.fillStyle='#ffd166';c.beginPath();c.ellipse(0,30,92,84,0,0,7);c.fill();c.beginPath();c.arc(48,-62,52,0,7);c.fill();c.fillStyle='#e2571e';[[22,-112],[46,-124],[70,-114]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,17,0,7);c.fill()});c.beginPath();c.moveTo(94,-68);c.lineTo(130,-54);c.lineTo(94,-42);c.fill();c.fillStyle='#1b1b1b';c.beginPath();c.arc(62,-70,8,0,7);c.fill();c.fillStyle='#f0a830';c.beginPath();c.ellipse(-22,34,50,36,-.35,0,7);c.fill();c.strokeStyle='#e2571e';c.lineWidth=11;[-22,24].forEach(x=>{c.beginPath();c.moveTo(x,108);c.lineTo(x,146);c.lineTo(x+22,152);c.stroke()});c.restore()});
bx(W-.1,.9,.1,M(0x0b2b2a),0,2.72,-.12);const neon=pl(W-.2,.82,sign,0,2.72,-.182);bx(.05,2.3,.05,steel,-W/2+.08,1.15,-.12);bx(.05,2.3,.05,steel,W/2-.08,1.15,-.12);
/* awning over the counter, menu board, lantern string */
{const at=cv(256,64,(c)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#0f766e':'#fff1d6';c.fillRect(i*32,0,32,64)}}),aw=new T3.Mesh(new T3.BoxGeometry(W-.06,.04,.8),new T3.MeshStandardMaterial({map:at,roughness:.7}));aw.position.set(0,2.2,-.42);aw.rotation.x=-.24;g.add(aw)}
pl(1.5,.8,cv(512,272,(c,w,h)=>{c.fillStyle='#143d3a';c.fillRect(0,0,w,h);c.strokeStyle='#ffb347';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);c.textBaseline='middle';[['ไก่ทอดชิ้นใหญ่','45'],['ถังสุขใจ','159'],['ข้าวหมกไก่','70'],['ชาเย็นถุงใหญ่','30']].forEach(([a,b],i)=>{c.font='bold 38px "Sign Mitr",sans-serif';c.fillStyle='#fff3d6';c.textAlign='left';c.fillText(a,34,50+i*58);c.fillStyle='#ffd166';c.textAlign='right';c.fillText(b+'.-',w-34,50+i*58)})}),.1,1.72,1.36);
const lampM=new T3.MeshBasicMaterial({color:0xffc070});[-.8,0,.8].forEach(x=>{const l=new T3.Mesh(new T3.SphereGeometry(.07,14,10),lampM);l.position.set(x,2.02,-.72);g.add(l)});
/* light: borrowed from a street lamp far away. A light that comes and goes changes the light count, and then every material in town needs a new shader */
const borrow=(l,at,col,power,dist,decay)=>{let own=null;return k=>{if(k>0){own=own||[l.position.clone(),l.color.getHex(),l.decay];l.position.copy(at);l.color.setHex(col);l.distance=dist;l.decay=decay;l.intensity=power*k}else if(own){l.position.copy(own[0]);l.color.setHex(own[1]);l.decay=own[2];own=null}}};let glow=null;

/* the owner: a cheerful man in a white robe, with a trimmed beard and a red-checked headscarf */
const look=Object.assign(Shop.randomLook(false),{female:false,skin:0xc08a5a,shirt:0xfbfaf6,style:6,long:true,pants:0xf1eee6,coat:0xfbfaf6,jacket:0,hair:0x17110d,beard:1,stache:1,hat:null,hs:0,apron:0x0f766e,tie:0,cane:0,shades:0,crown:0,camo:0,ears:0,bow:0,num:0,band:0,skirt:false,tails:false,animal:null,wings:null,horns:0,halo:0,noPack:1,bag:null,acc:.6,acc2:.3,shoe:0x5a3a22,h:1.02});
const fest=window.Look&&Look.fest;if(fest)Look.fest=false;const f=Shop.figure(look);if(fest)Look.fest=true;   /* no Santa hat over the headscarf */
{const h=f.head,ct=cv(128,128,(c)=>{c.fillStyle='#fbfaf6';c.fillRect(0,0,128,128);c.strokeStyle='#c0392b';c.lineWidth=3;for(let i=-128;i<256;i+=12){c.beginPath();c.moveTo(i,0);c.lineTo(i+128,128);c.moveTo(i+128,0);c.lineTo(i,128);c.stroke()}});ct.wrapS=ct.wrapT=T3.RepeatWrapping;const cloth=new T3.MeshStandardMaterial({map:ct,roughness:.9,side:T3.DoubleSide,emissive:0x222222});
 const dome=new T3.Mesh(new T3.SphereGeometry(.212,26,14,0,Math.PI*2,0,Math.PI*.46),cloth);dome.position.y=.035;h.add(dome);
 const dr=new T3.CylinderGeometry(.212,.30,.42,30,5,true,Math.PI*.30,Math.PI*1.40),p=dr.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=(.21-y)/.42,a=Math.atan2(p.getX(i),p.getZ(i)),r=Math.hypot(p.getX(i),p.getZ(i))*(1+.05*k*Math.sin(a*11));p.setX(i,Math.sin(a)*r);p.setZ(i,Math.cos(a)*r*.86-.02*k)}dr.computeVertexNormals();const drape=new T3.Mesh(dr,cloth);drape.position.y=-.155;h.add(drape);
 [0,.026].forEach(y=>{const r=new T3.Mesh(new T3.TorusGeometry(.207,.014,10,30),M(0x15130f,{roughness:.6}));r.rotation.x=Math.PI/2+.05;r.position.y=.075+y;h.add(r)})}
f.g.position.set(cx+.12,0,zc+.72);f.g.rotation.y=Math.PI;S.add(f.g);const man={f,t:0,speed:1,seed:3.3,ctl:true};if(Shop.setMood)Shop.setMood(f,'happy');
/* speech bubble */
const say=pl(1.5,.42,cv(512,144,(c,w,h)=>{c.fillStyle='#ffffff';c.beginPath();c.roundRect?c.roundRect(6,6,w-12,h-40,40):c.rect(6,6,w-12,h-40);c.fill();c.beginPath();c.moveTo(w/2-22,h-36);c.lineTo(w/2+22,h-36);c.lineTo(w/2,h-6);c.fill();c.fillStyle='#d9480f';c.font='bold 48px "Sign Mitr",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('มาๆ ไก่ร้อนๆ!',w/2,(h-30)/2+4)}),.12,2.13,.5);say.renderOrder=6;

/* ---------- menu ---------- */
const st=Town.state,up=(k,v)=>{if(!st.buff||st.buff.day!==s.day)st.buff={day:s.day};st.buff[k]=Math.max(st.buff[k]||0,v)},I=(th,en,p,dt,de,go)=>({n:[th,en],p,d:[dt,de],go});
Town.menu.MFC={ic:'🍗',hi:['อาบัง: มาๆ น้อง! ไก่ร้อนๆ เพิ่งขึ้นจากกระทะ','Owner: Come, come, my friend! Fresh out of the fryer'],items:[
 I('ไก่ทอดชิ้นใหญ่ 🍗+40','Big fried chicken piece 🍗+40',45,'กรอบนอกนุ่มใน','Crisp outside, juicy inside',()=>{}),
 I('ถังสุขใจ 🍗+90','Happy bucket 🍗+90',159,'อิ่มยาว XP +25% ทั้งวัน','Very full, +25% XP today',()=>up('xp',1.25)),
 I('ข้าวหมกไก่ 🍗+60','Chicken biryani 🍗+60',70,'ลูกค้ารอได้นานขึ้น 15% ทั้งวัน','Customers wait 15% longer today',()=>up('pat',1.15)),
 I('ชาเย็นถุงใหญ่ 🍗+12','Big iced tea 🍗+12',30,'ชื่นใจ ทิป +10% ทั้งวัน','Refreshing, +10% tips today',()=>up('tip',.10))]};
const btn=document.createElement('button');btn.className='go';btn.style.display='none';btn.textContent='🍗 MFC (F)';const FOUND='pcsim_mfc';let near=false,found=false;try{found=!!localStorage.getItem(FOUND)}catch(e){}
const open=()=>{if(!found){found=true;try{localStorage.setItem(FOUND,'1')}catch(e){}s.money+=200;setTimeout(()=>toast('🤫 '+L(['เจอร้านลับ MFC แล้ว! อาบังแถมให้ ฿200','You found the secret MFC! The owner gives you ฿200'])),500)}Town.open({type:'MFC'})};btn.onclick=open;
addEventListener('keydown',e=>{if(e.code=='KeyF'&&!e.repeat&&near&&s.view=='shop'&&document.getElementById('cz').className!='on'){e.preventDefault();e.stopImmediatePropagation();open()}},true);
window.MFC={P:[-1.35,-.6,-.55,1.0],get audio(){return{mode,vol,g:gain&&gain.gain.value,t:el&&el.currentTime}},x:cx,z:zc-.75,get found(){return found},open,borrow};

/* ---------- the song ---------- */
let ac=null,gain=null,lp=null,el=null,mode='',seq=0,nx=0,tm=null,vol=0;
/* fallback tune, written for this stall: a bouncy two-bar riff */
const RIFF=[0,4,7,4,9,7,4,-1,2,5,9,5,7,5,2,-1,0,4,7,12,11,7,4,-1,5,4,2,-1,-5,-1,0,-1];
function tune(){while(nx<ac.currentTime+.3){const n=RIFF[seq%32],t=nx,o1=(f,d,ty,v)=>{const o=ac.createOscillator(),q=ac.createGain();o.type=ty;o.frequency.value=f;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q);q.connect(gain);o.start(t);o.stop(t+d+.02)};if(n>=0||n<-1)o1(392*Math.pow(2,n/12),.24,'triangle',.5);if(seq%4==0)o1(98*Math.pow(2,[0,0,5,0][(seq>>3)%4]/12),.3,'sine',.7);if(seq%4==2)o1(784,.05,'square',.06);seq++;nx+=.155}}
function startSong(){if(mode)return;mode='load';ac=audio();if(!ac){mode='';return}gain=ac.createGain();gain.gain.value=0;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;lp.connect(gain);gain.connect(ac.destination);
 el=new Audio('mfc.mp3');el.loop=true;el.preload='auto';el.addEventListener('error',()=>{if(mode!='tune'){mode='tune';nx=ac.currentTime+.05;tm=setInterval(()=>{if(vol>.004)tune();else nx=ac.currentTime+.05},120)}},{once:true});
 try{ac.createMediaElementSource(el).connect(lp)}catch(e){}el.play().then(()=>{mode='file'}).catch(()=>{if(mode=='load')mode=''})}
const quiet=()=>s.mute||document.documentElement.dataset.back||s.view!='shop'||(typeof Menu!='undefined'&&Menu.isOpen)||document.hidden;
setInterval(()=>{if(!s.started)return;const acts=document.getElementById('acts');if(acts&&btn.parentNode!==acts)acts.appendChild(btn);
 const p=s.view=='shop'?(Shop.pov&&!Shop.pov.dead?Shop.pov.p.f.g.position:null):null,hall=p&&MFC.room&&p.x>32.6&&MFC.room(p.x,p.z),d=p?Math.hypot(p.x-cx,p.z-(zc-.8)):99,inSoi=hall||p&&p.x>A.x0-.4&&p.x<A.x1+.4&&p.z>A.zA-.6;
 near=!!p&&inSoi&&(hall||d<1.5);btn.style.display=near?'block':'none';
 /* silent beyond 16 m, muffled round the corner, full at the counter */
 const k=Math.max(0,1-(hall?Math.min(d,1.5):d)/16),want=quiet()||!p?0:Math.pow(k,1.7)*(inSoi?.85:.5)*Settings.st.master;
 if(want>.003&&!mode)startSong();if(gain&&ac){vol=want;gain.gain.setTargetAtTime(want,ac.currentTime,want?.35:.12);lp.frequency.setTargetAtTime(inSoi?18000:1100,ac.currentTime,.3);if(typeof Music!='undefined'&&'duck' in Music)Music.duck=(1-Math.min(.85,want*1.6))*(typeof Homeless!='undefined'&&Homeless.duck||1);
  if(mode=='file'){if(want<.002&&!el.paused&&gain.gain.value<.003)el.pause();else if(want>.003&&el.paused)el.play().catch(()=>{})}}},150);

/* ---------- movement: beckoning "come here" ---------- */
let last=performance.now();const _f=Shop.frame;Shop.frame=function(){const n=performance.now(),dt=Math.max(0,Math.min(.06,(n-last)/1000));last=n;const c=Shop.camera.position,far=Math.hypot(c.x-cx,c.z-zc),vis=far<34;g.visible=f.g.visible=vis;
 glow=glow||borrow(Shop.lamps[3].l,g.localToWorld(new T3.Vector3(0,1.95,-.9)),0xffb060,.9,6,1.8);glow(Math.min(1,Math.max(0,(15-far)/3)));
 if(vis){man.t+=dt;Shop.anim(man,dt,false,{});const t=n/1000,a=f.arms[0],k=a&&a.userData.fore,a2=f.arms[1],k2=a2&&a2.userData.fore,cyc=(t%6)<4.4;
  if(a&&k&&window.MFC.pose!==0){const w=cyc?1:.0,q=.5+.5*Math.sin(t*7);man.w=(man.w||0)+(w-(man.w||0))*Math.min(1,dt*6);const P=MFC.P;a.rotation.x+=(P[0]-a.rotation.x)*man.w;a.rotation.z+=(P[1]-a.rotation.z)*man.w;k.rotation.x+=((P[2]-q*P[3])-k.rotation.x)*man.w;a2.rotation.x+=(-.12-a2.rotation.x)*man.w;a2.rotation.z+=(.1-a2.rotation.z)*man.w;k2.rotation.x+=(-.25-k2.rotation.x)*man.w}
  say.position.y=2.13+Math.sin(t*2.4)*.025;say.visible=cyc&&Math.hypot(c.x-cx,c.z-zc)<13;lampM.color.setHSL(.09,1,.66+.05*Math.sin(t*5));neon.material.color.setScalar(.93+.07*Math.sin(t*9)*Math.sin(t*2.3))}
 return _f.apply(this,arguments)};
})();
