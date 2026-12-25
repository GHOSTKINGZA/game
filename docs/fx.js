/* fx.js — เสียงและเอฟเฟกต์ภาพ (สังเคราะห์ทั้งหมด ไม่มีไฟล์เสียง)
   เสียงบรรยากาศ: ถนน · นกร้อง (กลางวัน) · จิ้งหรีด (กลางคืน) · ฝน · แตรรถเป็นครั้งคราว · เสียงเพลงคลอเบาลงตอนอยู่ในร้าน
   เสียงเอฟเฟกต์: ขันสกรู · ฝีเท้าตอนเดิน POV · เงินเข้า (กริ๊ง) · เปิดเครื่องผ่าน / ไม่ผ่าน
   ภาพ: ประกายตอนวางชิ้นส่วน/ขันสกรูครบ · แสงฟ้าเมื่อเปิดเครื่องผ่าน · ขอบแดงและจอสั่นเมื่อไม่ผ่าน */
const FX=(()=>{
const R=(a,b)=>a+Math.random()*(b-a),G=()=>s.mute?0:Settings.gain(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- เสียงสั้น ---------- */
function blip(f0,f1,d,ty='sine',v=.05,dl=0){const g0=G()*v;if(!g0)return;try{const ac=audio(),t=ac.currentTime+dl,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(g0,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfx={
 kaching(){blip(1568,1568,.12,'square',.035);blip(2093,2093,.35,'triangle',.05,.07);Sfx.noise(.08,.25,6000,1.5,'highpass')},
 screw(){Sfx.noise(.09,.22,2400,4);blip(190,150,.08,'sawtooth',.02)},
 tight(){blip(880,1320,.08,'triangle',.05);blip(1320,1320,.12,'sine',.03,.06)},
 step(wet){Sfx.noise(.06,wet?.22:.16,wet?1400:380,1.2,wet?'bandpass':'lowpass')},
 boot(){[392,523,659,784,1046].forEach((f,i)=>blip(f,f*1.003,.22,'triangle',.05,i*.07));blip(220,880,.6,'sine',.025)},
 fail(){blip(300,90,.45,'sawtooth',.05);Sfx.noise(.25,.25,200,.8,'lowpass')},
 honk(){const f=R(330,420);blip(f,f,.22,'square',.02);blip(f*1.26,f*1.26,.22,'square',.015)},
 woof(){[0,.24].forEach(d=>{blip(480,170,.13,'sawtooth',.06,d);blip(240,120,.15,'square',.03,d);setTimeout(()=>Sfx.noise(.1,.22,650,1.2,'bandpass'),d*1000)})},   /* หมา: เห่า 2 ครั้ง เสียงต่ำ ห้วน */
 meow(){const f=R(.9,1.15);blip(520*f,900*f,.16,'triangle',.05);blip(900*f,460*f,.3,'triangle',.05,.15);blip(1040*f,1800*f,.16,'sine',.012);blip(1800*f,920*f,.3,'sine',.012,.15)},   /* แมว: เหมียวว เสียงสูง ขึ้นแล้วลง */
 purr(){for(let i=0;i<14;i++)setTimeout(()=>Sfx.noise(.05,.1,170,2,'lowpass'),i*55)},   /* แมวคราง: สั่นเบาๆ เร็วๆ */
 hiss(){Sfx.noise(.55,.18,5200,.8,'highpass');blip(700,380,.5,'sawtooth',.012)},
 chirp(){const f=R(2600,3600),n=Math.floor(R(2,5));for(let i=0;i<n;i++)blip(f,f*R(1.2,1.5),.07,'sine',.018,i*.11)}};

/* ---------- เสียงบรรยากาศ (ลูปเสียงรบกวนที่กรองแล้ว) ---------- */
let amb=null;
function loopNode(freq,type,q){const ac=audio(),n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);let last=0;for(let i=0;i<n;i++){last=last*.6+(Math.random()*2-1)*.4;c[i]=last}
 const src=ac.createBufferSource();src.buffer=b;src.loop=true;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=ac.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(ac.destination);src.start();return g}
function crickets(){const ac=audio(),o=ac.createOscillator(),m=ac.createOscillator(),mg=ac.createGain(),g=ac.createGain();o.frequency.value=4300;m.frequency.value=28;mg.gain.value=.5;m.connect(mg);mg.connect(g.gain);o.connect(g);const out=ac.createGain();out.gain.value=0;g.connect(out);out.connect(ac.destination);o.start();m.start();return out}
function ambience(){if(amb||typeof AC=='undefined'||!AC||AC.state!='running')return;try{amb={street:loopNode(420,'lowpass',.7),rain:loopNode(2600,'bandpass',.5),night:crickets()}}catch(e){amb={}}}
const ramp=(g,v)=>{if(g)g.gain.setTargetAtTime(v,AC.currentTime,.4)};
let chirpT=3,honkT=15;
function ambTick(dt){ambience();if(!amb||!amb.street)return;const away=document.hidden||document.documentElement.dataset.back||(document.getElementById('menu')||{}).className=='on',k=away?0:G(),inShop=s.view=='shop',out=inShop&&typeof Shop!='undefined'&&(Shop.view=='outside'||Shop.pov),night=typeof Shop!='undefined'&&Shop.isNight&&Shop.isNight(),rain=typeof Life!='undefined'&&Life.raining;
 const lvl=!inShop?.15:out?1:.45;
 ramp(amb.street,k*.05*lvl);ramp(amb.rain,rain?k*(out?.09:inShop?.025:.012):0);ramp(amb.night,night&&!rain?k*.006*lvl:0);
 if(!inShop||!k)return;if(!night&&!rain&&(chirpT-=dt)<0){chirpT=R(3,9);if(out||Math.random()<.4)sfx.chirp()}
 if((honkT-=dt)<0){honkT=R(18,45);if(out)sfx.honk()}}

/* ---------- เอฟเฟกต์ภาพ ---------- */
const css=document.createElement('style');css.textContent=`
.spk4{position:fixed;z-index:58;width:6px;height:6px;border-radius:50%;pointer-events:none;background:#fff7c2;box-shadow:0 0 8px 2px #ffd84a;transition:transform .55s ease-out,opacity .55s}
.glow4{position:absolute;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .6s}
.glow4.ok{background:radial-gradient(circle at 50% 55%,#4fd1c566,transparent 60%)}.glow4.bad{box-shadow:inset 0 0 90px 30px #ef4444aa}
.glow4.on{opacity:1;transition:none}   /* show at once, fade out slowly: a fade-in is missed on slow devices */
.shake4{animation:shk4 .45s}@keyframes shk4{20%{transform:translate(-6px,2px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-4px,1px)}80%{transform:translate(3px,0)}}
@media(prefers-reduced-motion:reduce){.spk4{display:none}.shake4{animation:none}}`;document.head.appendChild(css);
let px=innerWidth/2,py=innerHeight/2;addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY},{passive:true});addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY},{passive:true});
function sparks(n=10,x=px,y=py){if(calm)return;for(let i=0;i<n;i++){const e=document.createElement('div');e.className='spk4';e.style.left=x+'px';e.style.top=y+'px';document.body.appendChild(e);
 const a=R(0,6.28),d=R(25,70);requestAnimationFrame(()=>{e.style.transform=`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-20}px) scale(.3)`;e.style.opacity='0'});setTimeout(()=>e.remove(),600)}}
let glowEl=null;function glow(kind){const st=document.querySelector('.stage');if(!st)return;if(!glowEl){glowEl=document.createElement('div');st.appendChild(glowEl)}else if(glowEl.parentNode!==st)st.appendChild(glowEl);
 glowEl.className='glow4 '+kind+' on';setTimeout(()=>{if(glowEl)glowEl.className='glow4 '+kind},kind=='ok'?700:500);if(kind=='bad'){st.classList.remove('shake4');void st.offsetWidth;st.classList.add('shake4')}}

/* ---------- ต่อเข้ากับเกม: ดูการเปลี่ยนแปลงของสถานะ ---------- */
if(typeof Guide!='undefined'&&Guide.log){const _l=Guide.log;Guide.log=function(k){_l.apply(this,arguments);if(k=='part'||k=='fan'||k=='led')sparks(12);else if(k=='cab')sparks(6)}}
let m0=null,scr={},booted=false,fail=false,stepT=0,lastP=null;
function tick(dt){if(typeof s=='undefined')return;
 if(m0!=null&&s.money-m0>=300)sfx.kaching();m0=s.money;
 if(s.scr){let turned=false,done=false;for(const k in s.scr){const v=s.scr[k],o=scr[k]||0;if(v>o)turned=true;if(v>=100&&o<100)done=true}scr=Object.assign({},s.scr);if(done){sfx.tight();sparks(8)}else if(turned)sfx.screw()}
 if(s.booted&&!booted){sfx.boot();glow('ok')}booted=!!s.booted;
 if(s.fail&&!fail){sfx.fail();glow('bad')}fail=!!s.fail;
 const pv=typeof Shop!='undefined'&&Shop.pov;if(pv&&pv.p&&s.view=='shop'){const q=pv.p.f.g.position,d=lastP?Math.hypot(q.x-lastP.x,q.z-lastP.z):0;lastP={x:q.x,z:q.z};
  if(d>.01&&q.y<.05){stepT-=dt*(d/dt>2.5?1.7:1);if(stepT<0){stepT=.42;sfx.step(typeof Life!='undefined'&&Life.raining&&q.z<-5.2)}}}else lastP=null;
 ambTick(dt)}
setInterval(()=>tick(.1),100);
/* hidden tab: pause all game audio (music timers get throttled there and stutter), resume on return */
document.addEventListener('visibilitychange',()=>{if(typeof AC=='undefined'||!AC)return;try{document.hidden?AC.suspend():AC.resume()}catch(e){}});
return Object.assign({sparks,glow},sfx)})();

/* ---------- ภาพแบบภาพยนตร์: ขอบจอมืดลงเล็กน้อย + สีสดขึ้นนิดหน่อย (ปิดเมื่อคุณภาพ "ต่ำ" เพื่อไม่ให้หนักเครื่อง) ---------- */
(()=>{const st=document.createElement('style');st.textContent=`#vig{position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse 75% 70% at 50% 48%,rgba(0,0,0,0) 58%,rgba(10,6,20,.30) 100%)}
 body.cinegrade #cv{filter:saturate(1.1) contrast(1.05)}`;document.head.appendChild(st);
 const v=document.createElement('div');v.id='vig';
 setInterval(()=>{const cv=document.getElementById('cv');if(cv&&cv.parentNode&&v.parentNode!==cv.parentNode)cv.parentNode.insertBefore(v,cv.nextSibling);
  document.body.classList.toggle('cinegrade',!(typeof Settings!='undefined'&&Settings.st&&Settings.st.q=='low'))},1000)})();
