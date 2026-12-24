/* survival.js — ระบบเอาชีวิตรอด: หลอดเลือด ❤ + หลอดอาหาร 🍗
   - อาหารลดตามเวลาในเกม (เฉพาะช่วงร้านเปิด หรือตอนออกไปเดินเล่นตอนกลางคืน) · วิ่งหิวเร็วขึ้น
   - หิวมาก (< 25) เดินช้าลง · อาหารหมด เลือดค่อยๆ ลด · อิ่ม (> 60) เลือดค่อยๆ ฟื้น
   - โดนรถชน เลือด -40 · ซื้ออาหารร้านข้างทาง (ก๋วยเตี๋ยว กาแฟ เบเกอรี่ มินิมาร์ท ไอศกรีม) อาหารเพิ่ม
   - ร้านยา/คลินิก รักษาเลือดเต็ม · เลือดหมด = เป็นลม ตื่นที่คลินิก เสียค่ารักษา ฿1,000 เวลาผ่านไป 3 ชม.
   - นอนข้ามคืน (วันใหม่) เลือด +30 */
const Surv=(()=>{
if(typeof Shop=='undefined')return{hp:100,food:100};
const KEY='pcsim_surv',st=(()=>{const d={hp:100,food:100,order:0,next:0};try{return keepTypes(d,JSON.parse(localStorage.getItem(KEY)))}catch(e){return d}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({hp:Math.round(st.hp),food:Math.round(st.food),tip:st.tip,order:st.order,next:st.next}))}catch(e){}};
const clamp=v=>Math.max(0,Math.min(100,v));
/* อาหารต่อเมนู (ลำดับตรงกับเมนูใน town.js) */
const FOOD={'ก๋วยเตี๋ยว':[45,40,50,40,80],'ร้านกาแฟ':[8,10,8,25],'ร้านเบเกอรี่':[10,15,20,10],'มินิมาร์ท':[0,10,5,15],'ร้านไอศกรีม':[12,12,20,0,10]};
const DRAIN=100/24,STARVE=100/6,REGEN=10;   /* ต่อ 1 ชั่วโมงในเกม: อิ่มเต็มอยู่ได้ 24 ชม.ที่ตื่นอยู่ (ราว 2 วันในเกม) · อดอาหารเลือดหมดใน 6 ชม. · ฟื้น 10/ชม. */

/* ---------- HUD ---------- */
const css=document.createElement('style');css.textContent=`#surv{position:absolute;right:12px;bottom:58px;z-index:4;display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none;font:600 12px/1 system-ui,sans-serif}
#surv .b{display:flex;align-items:center;gap:6px;background:rgba(15,18,24,.72);padding:4px 8px 4px 6px;border-radius:999px;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25)}
#surv .t{width:110px;height:9px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden}#surv .f{height:100%;border-radius:9px;transition:width .4s}
#surv .hp .f{background:linear-gradient(90deg,#ef4444,#f87171)}#surv .fd .f{background:linear-gradient(90deg,#f59e0b,#fcd34d)}
#surv .order{pointer-events:auto;border:0;border-radius:999px;padding:5px 10px;background:#f59e0b;color:#1f1300;font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25)}#surv .order:disabled{opacity:.5;cursor:default}
#surv .low{animation:survp .8s infinite alternate}@keyframes survp{to{background:rgba(185,28,28,.85)}}#surv .n{min-width:22px;text-align:right}
@media (max-width:600px){#surv{bottom:64px;right:6px}#surv .t{width:72px}}`;document.head.appendChild(css);
const el=document.createElement('div');el.id='surv';el.innerHTML='<div class="b hp" title="HP"><span>❤</span><div class="t"><div class="f"></div></div><span class="n"></span></div><div class="b fd" title="Food"><span>🍗</span><div class="t"><div class="f"></div></div><span class="n"></span></div><button class="order"></button>';
let mounted=false,shown='';function mount(){const stg=document.querySelector('.stage');if(stg&&!mounted){stg.appendChild(el);mounted=true}}
function draw(){mount();const on=s.started&&(s.view=='shop'||s.view=='bench'),wait=Math.max(0,(st.next||0)-s.clock),now_=[on,Math.round(st.hp),Math.round(st.food),st.hp<25,st.food<20,wait>0,st.food>85,s.lang].join();if(now_===shown)return;shown=now_;   /* runs every picture: touch the page only when something it shows has changed */
 el.style.display=on?'flex':'none';if(!on)return;
 const [h,f]=el.children;h.querySelector('.f').style.width=st.hp+'%';f.querySelector('.f').style.width=st.food+'%';h.querySelector('.n').textContent=Math.round(st.hp);f.querySelector('.n').textContent=Math.round(st.food);
 h.classList.toggle('low',st.hp<25);f.classList.toggle('low',st.food<20);
 const ob=el.children[2];ob.disabled=wait>0||st.food>85;ob.classList.toggle('full',!wait&&st.food>85);   /* not hungry: no button */ob.textContent=wait>0?L(['🛵 ข้าวกำลังมา…','🛵 Food on the way…']):L(['🍱 สั่งข้าว ฿90','🍱 Order food ฿90'])}

/* ---------- เหตุการณ์ ---------- */
const say=(th,en)=>{if(typeof toast=='function')toast(L([th,en]))};
let warned=0,lastHurt=s.hurt||0,fainting=false;
function faint(){if(fainting)return;fainting=true;
 if(Shop.pov&&Shop.pov.dead){setTimeout(()=>{if(Shop.pov&&Shop.pov.dead)Shop.respawn();wake()},2200);return}   /* hit by a car: let the crash play, then wake up at the clinic (never stuck in the crash state) */
 wake()}
function wake(){const fee=Math.min(1000,Math.max(0,s.money));s.money-=fee;st.hp=50;st.food=Math.max(st.food,50);s.hurt=0;
 if(Shop.pov&&!Shop.pov.dead){Shop.pov.y=0;Shop.pov.vy=0;const z=Shop.zones.find(z=>z.type=='คลินิก')||Shop.zones.find(z=>z.type=='ร้านยา');if(z){   /* wake on the pavement in front of the clinic: outside the facade (was placed inside the shop, where you can't walk) */
   const out=z.face<0?-1:1,ok=(x,zz)=>!Shop.canStand||Shop.canStand(x,zz);let px=z.x+1.3,pz=z.fz+out*1.4;
   for(let d=1.2;d<=3.2&&!ok(px,pz);d+=.2)for(const dx of [1.3,-1.3,0,2.2,-2.2]){if(ok(z.x+dx,z.fz+out*d)){px=z.x+dx;pz=z.fz+out*d;break}}
   Shop.pov.p.f.g.position.set(px,0,pz);Shop.pov.p.f.g.rotation.y=out<0?0:Math.PI;Shop.pov.yaw=out<0?Math.PI:0}}
 else if(Shop.pov&&Shop.respawn)Shop.respawn();
 s.clock=Math.min(s.clock+3,31.5);   /* past midnight the clock runs on to 32 = 8 in the morning */save();if(typeof window.save=='function')window.save();if(typeof ui=='function')ui();
 whenFree(()=>modal(`<b style="font-size:24px;color:#f87171">😵 ${L(['เป็นลม!','You fainted!'])}</b><p>${L(['เลือดหมดจนหมดสติ มีคนพาส่งคลินิก ตื่นมาอีกที 3 ชั่วโมงผ่านไป<br>ค่ารักษา ฿'+fee.toLocaleString()+' · อย่าลืมกินข้าว และระวังรถนะ!','You passed out and were taken to the clinic. 3 hours went by.<br>Medical bill ฿'+fee.toLocaleString()+' · Remember to eat, and watch for cars!'])}</p><div class="center"><button class="go" onclick="unmodal()">OK</button></div>`));
 setTimeout(()=>fainting=false,1500)}
addEventListener('newshop',()=>{Object.assign(st,{hp:100,food:100,order:0,next:0});lastHurt=0;warned=0;save();draw()});

/* สั่งข้าวเดลิเวอรี: กินได้แม้นั่งประกอบคอมอยู่ (แพงกว่าเดินไปกินเอง) — ส่งถึงใน 1 ชม.ในเกม */
el.children[2].onclick=()=>{if(st.next>s.clock||st.food>85)return;if(s.money<90){say('💸 เงินไม่พอ','💸 Not enough money');return}s.money-=90;st.next=s.clock+1;st.order=1;save();if(typeof ui=='function')ui();say('🛵 สั่งแล้ว! ข้าวจะมาส่งในอีก 1 ชั่วโมง','🛵 Ordered! Food arrives in 1 hour')};
/* โดนรถชน: s.hurt เปลี่ยน 0 → มากกว่า 0 */
let lastDay=s.day;
function hitCheck(){const h=s.hurt||0;if(h>0&&!(lastHurt>0)){st.hp=clamp(st.hp-40);say('❤ เลือด -40 จากโดนรถชน','❤ -40 HP from the crash')}
 if(!h&&lastHurt>0&&!fainting)st.hp=100;   /* treated at the pharmacy (F) */
 lastHurt=h;if(s.day!==lastDay){lastDay=s.day;st.hp=clamp(st.hp+30);if(st.order)st.next=s.clock}}   /* a pending delivery arrives by morning */   /* a night's sleep */

/* กินอาหารจากร้านข้างทาง: เมนูบอกว่าอิ่มเพิ่มเท่าไร */
if(typeof Town!='undefined'&&Town.menu)for(const t in FOOD)(Town.menu[t]&&Town.menu[t].items||[]).forEach((it,i)=>{const n=FOOD[t][i];if(n&&!it.fed){it.fed=1;it.n=[it.n[0]+' 🍗+'+n,it.n[1]+' 🍗+'+n]}});
if(typeof Town!='undefined'&&Town.buy){const ob=Town.buy;Town.buy=function(i){const t=Town.cur&&Town.cur.type,m0=s.money,r=ob.apply(this,arguments),add=(FOOD[t]||[])[i]||0;
 if(add&&s.money<m0){st.food=clamp(st.food+add);if(t=='ร้านกาแฟ')st.hp=clamp(st.hp+3);save();draw();setTimeout(()=>say(`🍗 อิ่มขึ้น +${add}`,`🍗 Food +${add}`),400)}return r}}

/* ร้านยา / คลินิก: รักษาเลือดเต็ม (ไม่บาดเจ็บก็รักษาได้ ถ้าเลือดไม่เต็ม) */
{const oh=Shop.heal;Shop.heal=function(){if(s.hurt){oh.apply(this,arguments);st.hp=100}else if(st.hp<100){const fee=Math.min(200,Math.max(0,s.money));s.money-=fee;st.hp=100;say('💊 เลือดเต็มแล้ว! จ่าย ฿'+fee,'💊 Full HP! Paid ฿'+fee);if(typeof window.save=='function')window.save();if(typeof ui=='function')ui()}save();draw()}}


/* ---------- ลูป ---------- */
let prevClock=null,saveT=0,prevT=performance.now();
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-prevT)/1000);prevT=now;if(typeof s=='undefined'||!s.started)return draw();
 hitCheck();
 let dh=prevClock==null?0:s.clock-prevClock;prevClock=s.clock;if(dh<0||dh>2)dh=0;   /* new day / time jumps: no drain */
 const pov=Shop.pov,awake=s.open||(pov&&s.view=='shop'),running=pov&&pov.p&&pov.p.v>3;
 if(dh>0&&awake){st.food=clamp(st.food-DRAIN*dh*(running?1.4:1));
  if(st.food<=0)st.hp=clamp(st.hp-STARVE*dh);else if(st.food>60&&!s.hurt)st.hp=clamp(st.hp+REGEN*dh)}
 if(st.food<25&&warned<1){warned=1;say('🍗 หิวแล้ว! ไปหาอะไรกินที่ร้านก๋วยเตี๋ยว เบเกอรี่ หรือมินิมาร์ท','🍗 Hungry! Grab food at the noodle shop, bakery or minimart')}
 if(st.food<=0&&warned<2){warned=2;say('⚠ อาหารหมด เลือดกำลังลด! รีบกินอะไรด่วน','⚠ Starving — HP is dropping! Eat something now')}
 if(st.food>30)warned=0;
 if(st.order&&s.clock>=st.next){st.order=0;st.next=0;st.food=clamp(st.food+45);save();say('🍱 ข้าวมาส่งแล้ว! อาหาร +45','🍱 Food delivered! +45')}
 if(st.hp<=0)faint();
 if((saveT-=dt)<=0){saveT=5;save()}
 draw()}
requestAnimationFrame(tick);
/* ครั้งแรกที่เล่น: บอกว่าหลอดสองหลอดนี้คืออะไร */
let tipT=setInterval(()=>{if(typeof s=='undefined'||!s.started)return;clearInterval(tipT);if(st.tip)return;st.tip=1;save();setTimeout(()=>say('❤ เลือด · 🍗 อาหาร — หิวแล้วไปกินร้านข้างทางหรือกด 🍱 สั่งข้าว · ระวังรถ!','❤ HP · 🍗 Food — eat at street shops or tap 🍱 Order food · watch for cars!'),2500)},1000);

/* a bite or a punch: lose HP and carry a wound that only the pharmacy / clinic can treat */
function wound(hp,th,en){st.hp=clamp(st.hp-hp);if(!s.hurt)s.hurt=1;lastHurt=s.hurt;save();draw();if(typeof window.save=='function')window.save();
 say(th+' ❤ -'+hp+' · ไปทำแผลที่ร้านยาหรือคลินิก (กด F)',en+' ❤ -'+hp+' · get it treated at the pharmacy or clinic (press F)')}
return{wound,get hp(){return st.hp},set hp(v){st.hp=clamp(v);draw()},get food(){return st.food},set food(v){st.food=clamp(v);draw()},get slow(){return st.food<25?.8:1},faint,FOOD,eat(n,hp=0){st.food=clamp(st.food+n);st.hp=clamp(st.hp+hp);save();draw()}}})();
