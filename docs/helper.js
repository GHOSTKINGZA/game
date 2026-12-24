/* helper.js — on-screen help that is hard to miss:
   · top-right: clock, time left today and every active boost with its countdown
   · 🧭 "where next?": one press lights a moving path on the ground to the place you should go
   · one big button on the assembly bench that always does the next step
   · loud warnings when health or food is running out
   Loads after kid.js / town.js / xmas.js. */
(()=>{
const stage=document.querySelector('.stage'),css=document.createElement('style');css.textContent=`
#hud2{position:absolute;top:10px;right:10px;z-index:3;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none;font-family:var(--rd)}
#hud2>*{pointer-events:auto}
#hud2 .tm2,#hud2 .bf{display:flex;align-items:center;gap:8px;background:color-mix(in srgb,var(--p) 95%,transparent);color:var(--tx);border:2px solid var(--bd);border-radius:14px;padding:5px 12px;font-size:14px;font-weight:600;box-shadow:var(--soft);font-variant-numeric:tabular-nums}
#hud2 .tm2.late{border-color:var(--bad);color:var(--bad)}
#hud2 .bf{position:relative;overflow:hidden;padding:5px 12px 9px 8px;border-color:var(--ac)}
#hud2 .bf .i{font-size:22px;line-height:1}#hud2 .bf b{font-size:14px}#hud2 .bf .s{font-size:15px;font-weight:700;color:var(--coin);margin-left:4px;min-width:42px;text-align:right}
#hud2 .bf.bad{border-color:var(--bad)}#hud2 .bf.bad .s{color:var(--bad)}
#hud2 .bf u{position:absolute;left:0;bottom:0;height:4px;background:var(--ac);transition:width .5s linear}#hud2 .bf.bad u{background:var(--bad)}
#way{display:flex;gap:0;border-radius:18px;box-shadow:0 4px 0 #0b4c9c,0 8px 18px #0004}
html body #way button{margin:0;border:0;color:#fff;background:#1f7ae0;font-family:var(--rd);font-weight:700}
html body #way .w1{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:18px 0 0 18px;font-size:17px;text-align:left;line-height:1.2}
html body #way .w2{border-radius:0 18px 18px 0;padding:0 12px;font-size:18px;border-left:2px solid #ffffff40}
#way .c{width:38px;height:38px;flex:none;border-radius:50%;background:#fff;color:#1f7ae0;display:grid;place-items:center;font-size:22px;transition:transform .15s linear}
#way small{display:block;font-size:13px;font-weight:600;opacity:.95}
html body #way.go button{background:#e2571e}#way.go{box-shadow:0 4px 0 #8f2f08,0 8px 18px #0004}#way.go .c{color:#e2571e}
#waypin{position:absolute;z-index:3;transform:translate(-50%,-100%);display:none;pointer-events:none;background:#e2571e;color:#fff;font:700 15px var(--rd);padding:6px 12px;border-radius:14px;border:2px solid #fff;box-shadow:0 4px 12px #0006;white-space:nowrap}
#waypin::after{content:'';position:absolute;left:50%;top:100%;border:9px solid transparent;border-top-color:#e2571e;transform:translate(-50%,0)}
html body #act{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:4;display:none;align-items:center;gap:12px;max-width:min(520px,calc(100% - 24px));padding:12px 24px 12px 16px;border:3px solid #fff;border-radius:24px;background:#1f9d55;color:#fff;font:700 20px/1.25 var(--rd);text-align:left;box-shadow:0 5px 0 #12633a,0 10px 24px #0006,0 0 0 0 #1f9d5588;animation:act2 1.8s ease-out infinite;touch-action:none;user-select:none;-webkit-user-select:none}
#act .e{font-size:34px;line-height:1;flex:none}#act small{display:block;font-size:14px;font-weight:500;opacity:.95}
html body #act.hold{background:#d97a12;box-shadow:0 5px 0 #8a4a05,0 10px 24px #0006}#act .g{position:absolute;left:0;bottom:0;height:7px;border-radius:0 0 20px 20px;background:#fff;width:0}
@keyframes act2{0%{outline:0 solid #ffffffcc;outline-offset:0}70%,100%{outline:3px solid #ffffff00;outline-offset:14px}}
#warn2{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:6;display:none;width:min(560px,calc(100% - 24px));background:#b3261e;color:#fff;border:3px solid #fff;border-radius:20px;padding:12px 16px;font-family:var(--rd);box-shadow:0 10px 30px #0008}
#warn2.food{background:#b85c00}#warn2 .t{display:flex;gap:12px;align-items:center;font-weight:700;font-size:20px;line-height:1.25}#warn2 .t span{font-size:42px;line-height:1;animation:beat 1s ease-in-out infinite}#warn2 .t small{display:block;font-size:14px;font-weight:500}
#warn2 .m{height:14px;border-radius:9px;background:#0005;overflow:hidden;margin:8px 0}#warn2 .m i{display:block;height:100%;background:#fff;border-radius:9px;transition:width .4s}
#warn2 .b{display:flex;gap:8px;flex-wrap:wrap}html body #warn2 .b button{flex:1 1 auto;margin:0;background:#fff;color:#7a1410;border:0;font:700 16px var(--rd);padding:10px 14px;border-radius:14px}html body #warn2 .b .no{flex:0 0 auto;background:#0003;color:#fff}
@keyframes beat{0%,100%{transform:scale(1)}30%{transform:scale(1.18)}}
#edge2{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .5s;border-radius:inherit}#edge2.on{opacity:1;animation:edge2 1.6s ease-in-out infinite}@keyframes edge2{50%{opacity:.55}}
html body #surv .b.low{transform:scale(1.18);transform-origin:right center;outline:3px solid #fff;background:#b3261e;color:#fff}
/* bench toolbar: every button shows its name, and the first button is readable (it was white on cream) */
html body.vb #cams button:not(.big){font-size:12px;flex-direction:column;gap:2px;padding:5px 10px;line-height:1.1;min-width:58px;white-space:nowrap}
html body.vb #cams button:not(.big) .ic{width:22px;height:22px}
html body #cams>button.big{font-size:16px;font-weight:700;white-space:nowrap}
html body #cams>button.big.warn{background:var(--c1)!important;color:#fff!important;border-color:#8a3d22!important}
html body #tray .tabs .tools .tl,html body #tray .tabs .seg button{font-size:15px;white-space:nowrap}
html body #cams button.fun.auto,html body #cams button.fun.auto .ic{background-color:#fff3d6!important;color:#7a4a00!important;opacity:1;text-shadow:none}html body #cams button.fun.auto{border-color:#d9a441!important}
@media(min-width:900px){html body.vb .main{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto}html body.vb .stage,html body.vb #cams,html body.vb #tray{grid-column:1}html body.vb #cams,html body.vb #tray .tabs{justify-content:safe center}html body.vb #cams{padding:4px}}
@media(max-width:820px){#hud2{top:46px;right:8px}html body.vs #hud2{top:8px}#hud2 .tm2,#hud2 .bf{font-size:12px;padding:3px 9px}#hud2 .bf{padding-bottom:7px}#hud2 .bf .i{font-size:17px}#hud2 .bf b{font-size:12px}#hud2 .bf .s{font-size:13px}
 html body #way .w1{font-size:14px;padding:7px 10px;gap:7px;max-width:210px}#way .c{width:30px;height:30px;font-size:17px}#way small{font-size:12px}
 html body #act{bottom:12px;font-size:17px;padding:10px 18px 10px 12px;width:max-content}#act .e{font-size:28px}#act small{font-size:12px}#warn2 .t{font-size:16px}#warn2 .t span{font-size:32px}html body #warn2 .b button{font-size:14px;padding:8px 10px}}
@media(prefers-reduced-motion:reduce){html body #act,#warn2 .t span,#edge2.on{animation:none}}`;document.head.appendChild(css);
const mk=(id,tag='div')=>{const e=document.createElement(tag);e.id=id;stage.appendChild(e);return e},set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const hud=mk('hud2'),act=mk('act','button'),pin=mk('waypin'),warn=mk('warn2'),edge=mk('edge2');warn.setAttribute('role','alert');
const tb=document.createElement('div'),way=document.createElement('div');tb.style.cssText='display:flex;flex-direction:column;align-items:flex-end;gap:6px';way.id='way';hud.append(tb,way);
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const busy=()=>document.getElementById('cz').className=='on'||(typeof Menu!='undefined'&&Menu.isOpen)||(typeof PC!='undefined'&&PC.isOpen);

/* ---------- clock and boosts ---------- */
const HOUR=30,OPEN_H=8,CLOSE_H=20;
function boosts(){const M=typeof Meta!='undefined'?Meta.state:{},b=M.buff&&M.buff.day===s.day?M.buff:{},left=Math.max(0,(CLOSE_H-s.clock)*HOUR),f=left/((CLOSE_H-OPEN_H)*HOUR),o=[],pc=v=>Math.round(v*100)+'%',day=(ic,n)=>o.push({ic,n:L(n),t:left>0?mmss(left):L(['ถึงเช้า','till morning']),f:left>0?f:1});
 if(b.xp)day('⭐',['XP ×'+b.xp,'XP ×'+b.xp]);if(b.tip)day('💰',['ทิป +'+pc(b.tip),'Tips +'+pc(b.tip)]);if(b.pat)day('😌',['ลูกค้าใจเย็น ×'+b.pat,'Patience ×'+b.pat]);if(b.special)day('👑',['ลูกค้าพิเศษ ×'+b.special,'Special customers ×'+b.special]);
 if(Bench.boost>0)o.push({ic:'☕',n:L(['ขันน็อตไว ×2','Fast screws ×2']),t:mmss(Bench.boost),f:Bench.boost/20});
 if(typeof Deco!='undefined'&&Deco.drink15>0)o.push({ic:'🥤',n:L(['ขันน็อตไว','Fast screws']),t:mmss(Deco.drink15),f:Deco.drink15/15});
 if(s.hurt)o.push({bad:1,ic:'🤕',n:L(['บาดเจ็บ เดินช้า','Hurt: slow']),t:L(['หาหมอ','see a doctor']),f:1});
 if(typeof Surv!='undefined'&&Surv.food<25)o.push({bad:1,ic:'🍗',n:L(['หิว เดินช้า','Hungry: slow']),t:Math.round(Surv.food)+'',f:Surv.food/100});return o}
function drawTop(){const left=(CLOSE_H-s.clock)*HOUR,late=s.open&&left<60&&left>0;
 set(tb,`<div class="tm2 ${late?'late':''}">${s.clock>=18||s.clock<6?'🌙':'🕒'} ${Shop.hhmm} · ${s.open?(left>0?L(['ปิดร้านใน ','closes in '])+mmss(left):L(['หมดเวลา','time is up'])):L(['ร้านปิดแล้ว','shop closed'])}</div>`+boosts().map(b=>`<div class="bf ${b.bad?'bad':''}"><span class="i">${b.ic}</span><b>${b.n}</b><span class="s">${b.t}</span><u style="width:${Math.round(b.f*100)}%"></u></div>`).join(''))}

/* ---------- where next? ---------- */
const T3=THREE,uT={value:0};let goal=null,route=[],mesh=null,idx=0,reT=0,list=false;
const me=()=>Shop.pov&&!Shop.pov.dead?Shop.pov.p.f.g.position:null,from=()=>me()||{x:Shop.home[0],z:Shop.home[1]};
const shops=re=>{const p=from();return Shop.zones.filter(z=>re.test(z.type)).map(z=>({x:z.x,z:z.fz-z.face*1.1,n:z.type,d:Math.hypot(z.x-p.x,z.fz-p.z)})).sort((a,b)=>a.d-b.d)[0]};
function places(){const o=[],q=Shop.queue().find(p=>p.ready),put=(ic,n,g)=>g&&o.push({ic,n:L(n),x:g.x,z:g.z,live:g.live}),j=s.job,fd=()=>shops(/ก๋วยเตี๋ยว|เบเกอรี่|มินิมาร์ท|กาแฟ/),food=typeof Surv!='undefined'?Surv.food:100,hp=typeof Surv!='undefined'?Surv.hp:100,cust=()=>put('🙋',['ลูกค้ารออยู่','A customer is waiting'],{get x(){return q.f.g.position.x},get z(){return q.f.g.position.z+.9},x0:1,live:q}),bench=()=>put('🔧',j?(s.booted?['ไปส่งงานที่โต๊ะ','Hand over at the bench']:['ไปประกอบคอม','Go and build']):['ห้องช่าง','Workshop'],{x:Shop.door.x+.35,z:Shop.door.z});
 if(s.hurt||hp<30)put('💊',['ไปหาหมอ / ร้านยา','Doctor / pharmacy'],shops(/ร้านยา|คลินิก/));if(food<30)put('🍜',['ไปหาอะไรกิน','Get some food'],fd());if(j)bench();if(q)cust();
 const gf=window.Gifts&&Gifts.left;if(gf&&gf.length){const p=from(),g=gf.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];put('🎁',[`หาของขวัญ ${Gifts.got}/${Gifts.max}`,`Find presents ${Gifts.got}/${Gifts.max}`],g)}
 if(!q&&!j)put('🏪',['กลับไปรอลูกค้า','Back to the counter'],{x:Shop.home[0],z:Shop.home[1]});if(!j)bench();if(food>=30)put('🍜',['ร้านอาหาร','Food'],fd());if(!(s.hurt||hp<30))put('💊',['ร้านยา','Pharmacy'],shops(/ร้านยา/));if(window.Ride&&Ride.near)put('🚲',['จักรยานเมือง','City bike'],Ride.near);if(window.MFC&&MFC.found)put('🍗',['MFC ไก่ทอดลับ','Secret MFC'],MFC);if(window.Park){put('🌳',['สวนสาธารณะ','Public park'],Park.gate);put('🏀',['สนามบาส','Basketball court'],Park.court)}put('🏦',['ธนาคาร','Bank'],shops(/ธนาคาร/));put('🕹️',['ร้านตู้เกม','Arcade'],{x:-9.15,z:-3.9});return o}
/* ribbon of moving arrows; bright orange with a white rim, readable on snow, tarmac and at night */
const mat=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{T:uT,E:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float T,E;varying vec2 u;void main(){float v=abs(u.x*2.-1.),f=fract(u.y*1.25-T*1.5+v*.55),a=step(f,.62),rim=step(.8,v)+step(.52,f)*a+step(f,.07);vec3 c=mix(vec3(.96,.36,.08),vec3(1.),clamp(rim,0.,1.));float e=smoothstep(0.,.5,u.y)*smoothstep(0.,.4,E-u.y);gl_FragColor=vec4(c,(a*.95+.0)*e*step(v,.97));}'});
const mark=new T3.Group();{const bm=new T3.Mesh(new T3.CylinderGeometry(.42,.42,4.2,28,1,true).translate(0,2.1,0),new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,uniforms:{T:uT},vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float T;varying float h;void main(){gl_FragColor=vec4(1.,.42,.10,pow(1.-h,1.6)*(.55+.15*sin(T*4.)));}'}));
 const ar=new T3.Mesh(new T3.ConeGeometry(.3,.55,24),new T3.MeshBasicMaterial({color:0xf0591a}));ar.rotation.x=Math.PI;const ring=new T3.Mesh(new T3.RingGeometry(.5,.68,40).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:0xf0591a,transparent:true,depthWrite:false}));ring.position.y=.05;mark.add(bm,ar,ring);mark.userData={ar,ring};mark.visible=false;Shop.scene.add(mark)}
function ribbon(pts){const P=[],U=[],I=[];let d=0;const fine=[];for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.25));for(let k=0;k<n;k++)fine.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n])}fine.push(pts[pts.length-1]);
 for(let q=0;q<3;q++)for(let i=1;i<fine.length-1;i++)fine[i]=[(fine[i-1][0]+fine[i][0]*2+fine[i+1][0])/4,(fine[i-1][1]+fine[i][1]*2+fine[i+1][1])/4];
 fine.forEach((p,i)=>{const a=fine[Math.max(0,i-1)],b=fine[Math.min(fine.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,w=.27;if(i)d+=Math.hypot(p[0]-a[0],p[1]-a[1]);P.push(p[0]-dz/l*w,.055,p[1]+dx/l*w,p[0]+dz/l*w,.055,p[1]-dx/l*w);U.push(0,d,1,d);if(i){const k=i*2;I.push(k-2,k-1,k,k-1,k+1,k)}});
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);if(!mesh){mesh=new T3.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=3;Shop.scene.add(mesh)}else{mesh.geometry.dispose();mesh.geometry=g}mesh.visible=true;mat.uniforms.E.value=d;return d}
function stop(){goal=null;mark.visible=false;if(mesh)mesh.visible=false;pin.style.display='none'}
function start(g){list=false;if(!g)return;if(!Shop.pov){Shop.enterPOV(Shop.everyone.find(p=>p.f&&p.f.hero)||Shop.everyone.find(p=>p.kind=='seller')||Shop.everyone[0]);if(typeof ui=='function')ui()}goal=g;reT=0;tone(660,.09,'triangle',.06);tone(990,.14,'triangle',.06,.09);drawWay()}
window.Way={start,stop,places,go(k){const p=places();start(k==null?p[0]:p.find(q=>q.ic==k))},get goal(){return goal},get route(){return route}};
way.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.className=='w1'){if(goal){stop();tone(400,.08,'triangle',.05)}else Way.go()}else if(b.className=='w2')pickList()});
function pickList(){const p=places();modal(`<h2>🧭 ${L(['อยากไปไหน?','Where to?'])}</h2><div class="menu">${p.map((q,i)=>`<button class="${i?'':'go'}" onclick="unmodal();Way.go('${q.ic}')">${q.ic} ${q.n}${i?'':' · '+L(['แนะนำ','suggested'])}</button>`).join('')}</div><div class="center"><button onclick="unmodal()">${L(['ปิด','Close'])}</button></div>`)}
function drawWay(){const on=s.view=='shop'&&s.started;way.style.display=on?'':'none';if(!on)return;way.className=goal?'go':'';const n=goal||places()[0],len=route.length&&goal?Math.round(mat.uniforms.E.value):0;
 set(way,goal?`<button class="w1"><span class="c">⬆</span><span>${n.ic} ${n.n}<small>${L(['อีก','']) } <i id="wayd" style="font-style:normal">${len}</i> ${L(['เมตร · แตะเพื่อหยุด','m · tap to stop'])}</small></span></button><button class="w2" aria-label="${L(['เลือกที่อื่น','Other places'])}">▾</button>`:`<button class="w1"><span class="c">🧭</span><span>${L(['ไปไหนต่อ?','Where next?'])}<small>${n.ic} ${n.n}</small></span></button><button class="w2" aria-label="${L(['เลือกที่อื่น','Other places'])}">▾</button>`)}
const v=new T3.Vector3();
function wayFrame(dt){if(!goal){return}const p=me();if(!p||(goal.live&&(goal.live.gone||!goal.live.ready))){stop();drawWay();return}
 const gx=goal.live&&goal.live.f?goal.live.f.g.position.x:goal.x,gz=goal.live&&goal.live.f?goal.live.f.g.position.z+.9:goal.z;uT.value=performance.now()/1000%1000;
 if((reT-=dt)<=0){reT=.5;route=[[p.x,p.z],...(window.Park?Park.trip([p.x,p.z],[gx,gz]):Nav.trip([p.x,p.z],[[gx,gz]]))];ribbon(route)}
 mark.visible=true;mark.position.set(gx,0,gz);mark.userData.ar.position.y=2.35+Math.sin(uT.value*4)*.14;const k=uT.value*.9%1;mark.userData.ring.scale.setScalar(.7+k*1.1);mark.userData.ring.material.opacity=1-k;
 const dist=Math.hypot(gx-p.x,gz-p.z);if(dist<(goal.live?1.5:1.0)){const g=goal;stop();okS();toast('✅ '+L(['ถึงแล้ว: ','You are here: '])+g.n);drawWay();return}
 /* the compass turns towards the path a few steps ahead */
 let ah=route[route.length-1],acc=0;for(let i=1;i<route.length;i++){acc+=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);if(acc>2.2){ah=route[i];break}}
 const a=Math.atan2(ah[0]-p.x,ah[1]-p.z)-Shop.pov.yaw,c=way.querySelector('.c');if(c)c.style.transform=`rotate(${-a}rad)`;const w=document.getElementById('wayd'),m=String(Math.round(mat.uniforms.E.value));if(w&&w.textContent!=m)w.textContent=m;
 const W=stage.clientWidth,H=stage.clientHeight;v.set(gx,2.95,gz).project(Shop.camera);const vis=v.z<1&&Math.abs(v.x)<.96&&v.y<.98&&v.y>-1&&!busy()&&!(innerWidth<=820&&(1-v.y)/2*H<175);pin.style.display=vis?'block':'none';if(vis){pin.style.left=(v.x+1)/2*W+'px';pin.style.top=Math.max(40,(1-v.y)/2*H)+'px';const t=`${goal.ic} ${goal.n} · ${m} ${L(['ม.','m'])}`;if(pin.textContent!=t)pin.textContent=t}}
const _f=Shop.frame;let lt=0;Shop.frame=function(){const r=_f.apply(this,arguments),n=performance.now(),dt=Math.min(.1,(n-lt)/1000);lt=n;wayFrame(dt);return r};

/* ---------- the big "do the next step" button on the bench ---------- */
let holding=false;
const loose=()=>screws().filter(q=>(s.scr[q.k]||0)<100);
function next(){if(s.view!='bench'||!s.job||!Guide.easy||busy()||(typeof Deco!='undefined'&&Deco.walking))return null;const r=Guide.info(),st=Guide.step;if(!r)return null;
 if(s.booted)return{e:'📦',t:L(['ส่งมอบงาน','Hand it over']),sub:L(['คอมติดแล้ว เก่งมาก!','It works. Great job!']),f:()=>deliver()};
 if(r.i<0||st=='power'&&r.key!='driver')return{e:'⏻',t:L(['เปิดเครื่อง','Power on']),sub:L(['ใส่ครบแล้ว ลองเปิดดู','Everything is in. Try it']),f:()=>A('power')};
 if(s.panelOn)return{e:'🔓',t:L(['เปิดฝาข้างเคส','Open the case']),sub:L(['ก่อนใส่ชิ้นส่วน','before fitting parts']),f:()=>A('panel')};
 if(s.rear)return{e:'↩️',t:L(['กลับมาดูด้านหน้า','Back to the front']),f:()=>A('cam','all')};
 if(r.key=='pull')return{e:'✋',t:L(['ถอดฮีตซิงก์ออกก่อน','Take the cooler off']),sub:L(['จะได้ทาซิลิโคนที่ซีพียู','so the paste can go on the CPU']),f(){const v=s.var.cooler;s.own[v]=(s.own[v]||0)+1;delete s.inst.cooler;delete s.var.cooler;changed();tone(350,.12,'triangle');ui()}};
 if(r.key=='driver')return{hold:1,e:'🪛',t:L(['กดค้างเพื่อขันน็อต','Hold to screw']),sub:L([`เหลืออีก ${loose().length} ตัว`,`${loose().length} left`])};
 if(r.key=='io')return{e:'🔌',t:L(['ต่อสายหลังเครื่อง','Plug in the back']),sub:L(['ไฟ · จอ · USB · เน็ต','power · screen · USB · internet']),f:()=>IO.open()};
 if(C[r.key]){const id=r.key;return{e:'🔗',t:L(['เสียบ','Plug in '])+L(C[id].n),sub:L(['หรือลากสายในภาพเองก็ได้','or drag it yourself']),f(){if(!srcOk(id))return;if(!s.inst[C[id].need]){trayPick(id);return}s.cab[id]={neat:true};Guide.log('cab',id);changed();okS();if(window.Kid&&Kid.on)Kid.teach(id);ui()}}}
 if(st=='extra'&&spec().strip&&!s.led)return part('led',L(['ไฟ RGB','the RGB lights']),'🌈');
 if(r.key&&DESKI[r.key])return{e:DESKI[r.key].e,t:L(['วาง','Place '])+L(DESKI[r.key].n)+L(['บนโต๊ะ',' on the desk']),f:()=>trayPick(r.key,null)};
 if(r.key&&P[r.key])return part(r.key,Guide.pname(st=='paste'&&r.key=='paste'?'paste':r.key),P[r.key].e);return null}
function part(k,n,e){const have=s.own[k]>0,c=isFree()||have?'':' '+baht(pr(k));return{e,t:L(['ใส่ ','Fit '])+n,sub:have||isFree()?L(['แตะเพื่อใส่ หรือลากจากชั้น','tap to fit, or drag it from the shelf']):L(['ซื้อแล้วใส่เลย','buy and fit'])+c,f(){if(!(s.own[k]>0)){if(!buy(k))return;s.own[k]=(s.own[k]||0)+1}if(window.Kid&&Kid.on)Kid.teach(k);place(k);ui()}}}
let cur=null;
function drawAct(){cur=next();act.style.display=cur?'flex':'none';if(!cur){holding=false;return}act.className=cur.hold?'hold':'';set(act,`<span class="e">${cur.e}</span><span>${cur.t}${cur.sub?`<small>${cur.sub}</small>`:''}</span><i class="g"></i>`)}
act.addEventListener('click',()=>{if(cur&&cur.f){cur.f();setTimeout(drawAct,60)}});
act.addEventListener('pointerdown',e=>{if(!cur||!cur.hold)return;e.preventDefault();e.stopPropagation();holding=true;try{act.setPointerCapture(e.pointerId)}catch(_){}});
const drop=()=>{if(holding){holding=false;s.hold=null;ui()}};['pointerup','pointercancel','lostpointercapture'].forEach(n=>act.addEventListener(n,drop));act.addEventListener('contextmenu',e=>e.preventDefault());
/* holding the button turns the next loose screw; the screwdriver model follows it */
const _b=window.benchFrame;window.benchFrame=function(dt,T){if(holding&&s.view=='bench'){const q=loose()[0];if(q){s.sel='driver';const r=cv.getBoundingClientRect(),p=V3(q.x,q.y,q.z).project(cam);s.pt={x:q.x,y:q.y,cx:r.left+(p.x+1)/2*r.width,cy:r.top+(1-p.y)/2*r.height};s.hold={screw:q};const g=act.querySelector('.g');if(g)g.style.width=(s.scr[q.k]||0)+'%'}else{holding=false;s.hold=null}}return _b.apply(this,arguments)};

/* ---------- health / food warnings ---------- */
let hush=0,beep=0,shown='';
function drawWarn(T){if(typeof Surv=='undefined')return;const hp=Surv.hp,fd=Surv.food,k=!s.started||busy()||(Shop.pov&&Shop.pov.dead)?'':hp<30?'hp':fd<25?'food':'';
 edge.className=k?'on':'';if(k)edge.style.boxShadow=`inset 0 0 ${k=='hp'?120:80}px ${k=='hp'?30:14}px ${k=='hp'?'#c4161688':'#e0780088'}`;
 if(k!=shown){shown=k;hush=0}const v=k=='hp'?hp:fd,show=k&&T>hush;warn.style.display=show?'block':'none';if(!show)return;
 if(T>beep){beep=T+(v<12?4:9);tone(k=='hp'?520:440,.16,'square',.06);tone(k=='hp'?390:330,.24,'square',.06,.2)}
 const shop=s.view=='shop',eat=(window.Hotbar&&Hotbar.inv||[]).findIndex(x=>{const it=Town.menu[x.t]&&Town.menu[x.t].items[x.i];return it&&/🍗/.test(it.n[0])}),can=!document.querySelector('#surv .order')||!document.querySelector('#surv .order').disabled;
 warn.className=k=='food'?'food':'';
 set(warn,k=='hp'?`<div class="t"><span>❤️</span><div>${L([`เลือดเหลือ ${Math.round(hp)}! ใกล้หมดแล้ว`,`Health ${Math.round(hp)}! Almost gone`])}<small>${fd<=0?L(['เลือดลดเพราะไม่ได้กินข้าว รีบกินก่อน','You are starving: eat first']):L(['รีบไปหาหมอหรือร้านยา ถ้าหมดจะเป็นลม','Get to a doctor or pharmacy, or you will faint'])}</small></div></div><div class="m"><i style="width:${hp}%"></i></div><div class="b">${fd<=40&&can?`<button data-a="order">🍱 ${L(['สั่งข้าว ฿90','Order food ฿90'])}</button>`:''}${shop?`<button data-a="💊">🧭 ${L(['พาไปหาหมอ','Take me to a doctor'])}</button>`:''}<button class="no" data-a="x" aria-label="${L(['ปิด','Close'])}">✕</button></div>`
  :`<div class="t"><span>🍗</span><div>${fd<=0?L(['อาหารหมดแล้ว! เลือดกำลังลด','No food left! Health is dropping']):L([`หิวแล้ว! อาหารเหลือ ${Math.round(fd)}`,`Hungry! Food ${Math.round(fd)}`])}<small>${L(['ถ้าอาหารหมด เลือดจะลดเรื่อยๆ','At zero your health starts to drop'])}</small></div></div><div class="m"><i style="width:${fd}%"></i></div><div class="b">${eat>=0?`<button data-a="eat${eat}">🎒 ${L(['กินของในกระเป๋า','Eat from the bag'])}</button>`:''}${can?`<button data-a="order">🍱 ${L(['สั่งข้าว ฿90','Order food ฿90'])}</button>`:`<button disabled>🛵 ${L(['ข้าวกำลังมา','Food is coming'])}</button>`}${shop?`<button data-a="🍜">🧭 ${L(['พาไปร้านอาหาร','Take me to food'])}</button>`:''}<button class="no" data-a="x" aria-label="${L(['ปิด','Close'])}">✕</button></div>`)}
warn.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.a)return;const a=b.dataset.a;if(a=='x')hush=performance.now()/1000+30;else if(a=='order'){const o=document.querySelector('#surv .order');if(o)o.click();hush=performance.now()/1000+20}else if(a.startsWith('eat'))Hotbar.use(+a.slice(3));else{hush=performance.now()/1000+45;Way.go(a)}});

const st0_=document.getElementById('step');
setInterval(()=>{const T=performance.now()/1000,on=s.started&&!(typeof Menu!='undefined'&&Menu.isOpen);hud.style.display=on?'':'none';if(on){drawTop();if(!goal)drawWay();const st=document.getElementById('step'),wide=innerWidth>820&&s.view=='bench'&&st&&st.style.display!='none';hud.style.right=wide?st.offsetWidth+22+'px':''}else act.style.display='none';if(on)drawAct();if(cur){const low=innerWidth<=820&&st0_.offsetParent;act.style.bottom=low?stage.clientHeight-st0_.offsetTop+8+'px':''}drawWarn(T)},250);
const _sv=window.setView;window.setView=function(){stop();return _sv.apply(this,arguments)};
})();
