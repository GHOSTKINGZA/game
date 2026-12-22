/* kid.js — โหมดมือใหม่: เด็กและคนที่ไม่รู้จักคอมเล่นได้
   · การ์ดขั้นตอนใหญ่ ภาษาง่าย มีภาพเปรียบเทียบ + ปุ่ม 🔊 อ่านออกเสียง + 👀 ชี้ให้ดู
   · แตะชิ้นส่วนแล้วบอกว่ามันคืออะไร · รับงานแล้วระบบเลือกชิ้นส่วนให้เอง · ไม่มีเวลาเร่ง ไม่หิว ไม่เป็นลม
   · ปุ่มใหญ่ ซ่อนปุ่มที่ยังไม่จำเป็น · หน้าแนะนำ 4 หน้าตอนเริ่ม
   Beginner mode for kids and people new to computers. */
window.Kid=(()=>{
const KEY='pcsim_kid';let on=(()=>{try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}})();
const keep=()=>{try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}};
/* แต่ละขั้น: ภาพ + ประโยคง่ายๆ พร้อมเปรียบเทียบกับของที่เด็กรู้จัก */
const STEP={panel:['🔓',['เปิดฝาข้างเคสก่อน เหมือนเปิดฝากล่องของเล่น','Open the side panel, like opening a toy box']],
 psu:['🔌',['ใส่ PSU = หัวใจที่ส่งไฟให้ทุกชิ้น วางไว้ด้านล่าง แล้วขันน็อต','Fit the PSU, the heart that sends power to every part. Then the screws']],
 mobo:['🟩',['ใส่เมนบอร์ด = บ้านที่ทุกชิ้นมาอยู่รวมกัน แล้วขันน็อต','Fit the motherboard, the home every part lives on. Then the screws']],
 cpu:['🧠',['ใส่ซีพียู = สมองของคอม หันสามเหลี่ยมสีทองให้ตรงมุม','Fit the CPU, the brain. Line up the gold triangle']],
 paste:['❄️',['บีบซิลิโคนนิดเดียว แล้วใส่ชุดพัดลมซีพียู ช่วยให้สมองไม่ร้อน','A pea of thermal paste, then the CPU cooler keeps the brain cool']],
 ram:['📟',['ใส่แรม = กระดาษทดที่คอมใช้จำงานตอนนี้','Fit the RAM, the scratch paper for what the PC is doing']],
 nvme:['💾',['ใส่ SSD = ตู้เก็บเกมและรูป · การ์ดจอ = นักวาดภาพบนจอ','Fit the SSD, the cupboard for games and photos · the graphics card draws the picture']],
 fan:['🌀',['ติดพัดลมเคส = หน้าต่างให้ลมพัดผ่าน เครื่องจะได้เย็น','Fit the case fans, windows that let air through']],
 cab:['🔗',['เสียบสายไฟ = เส้นเลือดส่งไฟจาก PSU ไปทุกชิ้น','Plug the power cables, the veins carrying power from the PSU']],
 extra:['🎁',['ติดไฟสวยๆ และวางจอ คีย์บอร์ด เมาส์ บนโต๊ะ','Add the lights and put the monitor, keyboard and mouse on the desk']],
 rear:['🔌',['ต่อสายด้านหลัง: ปลั๊กไฟ จอ อินเทอร์เน็ต เหมือนเสียบปลั๊กทีวี','Plug in the back: power, screen and internet, like a TV']],
 power:['⏻',['กดเปิดเครื่อง! ถ้าใส่ครบถูกต้อง คอมจะติด 🎉','Press power! If everything is right, it turns on 🎉']]};
/* แตะชิ้นส่วน = บอกว่ามันคืออะไร */
const PART={psu:['PSU','แปลงไฟบ้านให้คอมใช้ได้','turns wall power into power the PC can use'],mbI:['เมนบอร์ด','แผ่นใหญ่ที่ทุกชิ้นมาเสียบรวมกัน','the big board every part plugs into'],mbA:['เมนบอร์ด','แผ่นใหญ่ที่ทุกชิ้นมาเสียบรวมกัน','the big board every part plugs into'],
 cpuI:['ซีพียู','คิดคำนวณทุกอย่าง เหมือนสมอง','does all the thinking, like a brain'],cpuA:['ซีพียู','คิดคำนวณทุกอย่าง เหมือนสมอง','does all the thinking, like a brain'],paste:['ซิลิโคน','ช่วยส่งความร้อนจากซีพียูไปที่ฮีตซิงก์','moves heat from the CPU to the cooler'],
 cooler:['ชุดระบายความร้อน','เป่าให้ซีพียูเย็น ไม่ร้อนจนดับ','keeps the CPU cool'],rD4:['แรม','จำสิ่งที่กำลังทำอยู่ ปิดเครื่องแล้วลืม','remembers what you are doing now; forgets at power-off'],rD5:['แรม','จำสิ่งที่กำลังทำอยู่ ปิดเครื่องแล้วลืม','remembers what you are doing now; forgets at power-off'],
 nvme:['SSD','เก็บเกม รูป เพลง ไว้ได้ตลอด','keeps games, photos and music'],gpu:['การ์ดจอ','วาดภาพสวยๆ ให้ขึ้นจอ','draws the pictures on the screen'],fan:['พัดลมเคส','เป่าลมร้อนออกจากเคส','blows hot air out of the case'],led:['ไฟ RGB','ทำให้เครื่องสวยมีสีสัน','makes the PC colourful'],
 mon:['จอ','แสดงภาพ','shows the picture'],kb:['คีย์บอร์ด','ใช้พิมพ์','for typing'],mouse:['เมาส์','ใช้ชี้และคลิก','for pointing and clicking'],spk:['ลำโพง','ให้เสียงออกมา','plays the sound'],hs:['หูฟัง','ฟังเสียงคนเดียว','sound just for you'],
 atx:['สาย 24 พิน','สายใหญ่สุด ส่งไฟให้เมนบอร์ด','the biggest cable, powers the motherboard'],eps:['สาย EPS','ส่งไฟให้ซีพียู','powers the CPU'],pcie:['สาย PCIe','ส่งไฟให้การ์ดจอ','powers the graphics card'],
 sata:['สาย SATA','ส่งข้อมูลจาก SSD ลูกค้า','carries data from the customer SSD'],satap:['สายไฟ SATA','ส่งไฟให้ SSD ลูกค้า','powers the customer SSD'],
 driver:['ไขควง','กดค้างที่รูน็อตเพื่อขันให้แน่น','hold on a screw to tighten it'],unscrew:['คลายน็อต','กดค้างที่น็อตเพื่อคลายออก','hold on a screw to loosen it'],pull:['ถอดชิ้นส่วน','แตะชิ้นที่ใส่ผิดเพื่อถอดออก','tap a wrong part to take it out']};
let learn=null,learnT=0,cur='';
const esc=t=>String(t).replace(/[<>&"]/g,'');
function card(r,groups){const key=r.i>=0&&groups[r.i]?groups[r.i][0]:'done',st=STEP[key],pct=Math.round(Math.min(r.i<0?r.n:r.i,r.n)/r.n*100);
 const head=r.i<0?['🎉',s.booted?['เสร็จแล้ว! เก่งมาก กดปุ่ม 📦 ส่งมอบ ได้เลย','All done! Great job. Press 📦 Deliver']:['ใส่ครบแล้ว! กดเปิดเครื่องได้เลย','Everything is in! Press power']]:st||['👉',r.title];
 cur=L(head[1])+(r.act?'. '+L(r.act):'');
 return `<div class="kt"><span>⭐ ${r.i<0?L(['เสร็จ','Done']):L(['ขั้นที่','Step'])+' '+(r.i+1)+' / '+r.n}</span><div class="kp"><i style="width:${pct}%"></i></div></div>
 <div class="kb"><b class="ke">${head[0]}</b><div><p class="kh">${esc(L(head[1]))}</p>${r.act?`<p class="ka">👉 ${esc(L(r.act))}</p>`:''}${r.warn.map(w=>`<p class="kw">⚠ ${esc(L(w))}</p>`).join('')}</div></div>
 <div class="kl" id="kidlearn">${learn&&performance.now()<learnT?learn:''}</div>
 <div class="kbtn"><button onclick="Kid.say()">🔊 ${L(['ฟัง','Listen'])}</button><button onclick="Guide.focus()">👀 ${L(['ชี้ให้ดู','Show me'])}</button></div>`}
/* อ่านออกเสียง (ถ้าเครื่องมีเสียงภาษาไทย) */
function say(t){t=t||cur;if(!('speechSynthesis' in window)){toast(L(['เครื่องนี้อ่านออกเสียงไม่ได้','This device cannot read aloud']));return}
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[👉⚠🎉⭐🔓🔌🟩🧠❄️📟💾🌀🔗🎁⏻📦“”"]/gu,''));u.lang=s.lang=='th'?'th-TH':'en-US';u.rate=.95;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith(s.lang=='th'?'th':'en'));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
function teach(id){const p=PART[id];if(!p)return;learn=`📘 <b>${esc(p[0])}</b> ${esc(s.lang=='th'?p[1]:p[2])}`;learnT=performance.now()+7000;const el=document.getElementById('kidlearn');if(el)el.innerHTML=learn}
/* หน้าแนะนำ 4 หน้า */
const SLIDES=[['🏪',['ยินดีต้อนรับสู่ร้านคอมของเรา!','Welcome to our PC shop!'],['ลูกค้าจะเดินเข้ามาในร้าน แตะที่ตัวลูกค้าเพื่อคุย','Customers walk in. Tap one to talk']],
 ['🤝',['รับงาน','Take the job'],['กด "รับงาน" แล้วระบบจะเลือกชิ้นส่วนที่เหมาะให้เอง','Press "Take the job" and the right parts are picked for you']],
 ['🔧',['ประกอบตามลูกศร','Build by following the arrow'],['ดูการ์ดสีเขียว ทำทีละขั้น แตะ 🔊 เพื่อฟัง หรือ 👀 ให้ชี้ให้ดู','Follow the green card one step at a time. 🔊 to listen, 👀 to be shown']],
 ['🎉',['เปิดเครื่องแล้วส่งมอบ','Power on and deliver'],['ถ้าคอมติด กดส่งมอบ ได้เงินและดาว!','If it turns on, deliver it for money and stars!']]];
function intro(i=0){const sl=SLIDES[i];modal(`<div class="kid-intro"><div class="ki-e">${sl[0]}</div><h2>${L(sl[1])}</h2><p>${L(sl[2])}</p><div class="ki-dots">${SLIDES.map((_,k)=>`<i class="${k==i?'on':''}"></i>`).join('')}</div>
 <div class="menu">${i<SLIDES.length-1?`<button class="go big" onclick="Kid.intro(${i+1})">${L(['ต่อไป →','Next →'])}</button>`:`<button class="go big" onclick="unmodal()">${L(['เริ่มเล่นเลย!','Let\'s play!'])}</button>`}<button onclick="Kid.say('${esc(L(sl[1])+'. '+L(sl[2])).replace(/'/g,'')}')">🔊 ${L(['ฟัง','Listen'])}</button></div></div>`)}
function set(v){on=!!v;keep();if(on&&window.Guide&&!Guide.easy)Guide.mode();document.body.classList.toggle('kid',on);toast(on?'👶 '+L(['โหมดมือใหม่: เปิด (มีคนช่วยทุกขั้น)','Beginner mode on (help at every step)']):'🧑‍🔧 '+L(['โหมดปกติ','Normal mode']));ui()}

/* ---------- ต่อเข้ากับของเดิม ---------- */
const _ui=window.ui;window.ui=function(){_ui.apply(this,arguments);document.body.classList.toggle('kid',on);
 const m=$('more');if(m&&!m.querySelector('.kidt')){const b=document.createElement('button');b.className='kidt'+(on?' on':'');b.innerHTML=(on?'👶 ':'🧑‍🔧 ')+L(on?['โหมดมือใหม่: เปิด','Beginner mode: on']:['โหมดมือใหม่: ปิด','Beginner mode: off']);b.onclick=()=>set(!on);m.insertBefore(b,m.firstChild)}};
/* แตะชิ้นส่วนในถาด → บอกว่าคืออะไร */
const _tp=window.trayPick;window.trayPick=function(id){if(on)teach(id);return _tp.apply(this,arguments)};
/* รับงาน = เลือกชิ้นส่วนให้อัตโนมัติ ไม่ต้องเจอหน้าจัดสเปคที่ซับซ้อน */
const _talk=window.talk;window.talk=function(p){_talk.apply(this,arguments);if(!on||!p||!p.cu||p.cu.job)return;   /* repair/upgrade jobs keep their own flow */const b=$('take');if(!b)return;b.innerHTML='👍 '+L(['รับงาน (เลือกชิ้นส่วนให้)','Take the job (parts picked for you)']);
 b.onclick=()=>{builder('shop',p);try{autoSpec()}catch(e){}const before=s.job;try{confirmSpec()}catch(e){}if(s.job&&s.job!==before){const sp=s.job.spec,g=n=>K.get(n).name;
  modal(`<div class="kid-intro"><div class="ki-e">🎉</div><h2>${L(['รับงานแล้ว!','Job accepted!'])}</h2><p>${L(['เลือกชิ้นส่วนที่เหมาะให้แล้ว ต่อไปไปประกอบที่โต๊ะ ทำตามการ์ดสีเขียวทีละขั้นนะ','The right parts are picked. Now build it at the bench: follow the green card step by step'])}</p>
  <ul class="kparts"><li>🧠 ${g(sp.cpu)}</li><li>🟩 ${g(sp.mb)}</li><li>📟 ${sp.qty} × ${g(sp.ram)}</li>${sp.gpu?`<li>🎮 ${g(sp.gpu)}</li>`:''}<li>💾 ${g(sp.ssd)}</li><li>🔌 ${g(sp.psu)}</li></ul>
  <div class="menu"><button class="go big" onclick="unmodal();setView('bench')">🔧 ${L(['ไปประกอบเลย!','Go build it!'])}</button></div></div>`)}}};   /* if the auto pick can't be afforded, the normal spec screen stays open */
/* ไม่มีเวลาเร่ง */
const _sj=window.startJob;window.startJob=function(job){if(on&&job){job.left=null;job.limit=null}return _sj.apply(this,arguments)};
/* ไม่หิว ไม่เป็นลม (และไม่ต้องเตือนเรื่องอาหาร) */
const _toast=window.toast;window.toast=function(t){if(on&&/🍗/.test(t))return;return _toast.apply(this,arguments)};
setInterval(()=>{if(on&&window.Surv&&s.started){if(Surv.food<70)Surv.food=70;if(Surv.hp<70)Surv.hp=70}},2000);
/* ครั้งแรกที่เล่น: หน้าแนะนำ */
const _go=window.startGame;window.startGame=function(how){const r=_go.apply(this,arguments);if(on&&how=='new'){try{if(!localStorage.getItem('pcsim_kid_intro')){setTimeout(()=>intro(0),400);localStorage.setItem('pcsim_kid_intro','1')}}catch(e){setTimeout(()=>intro(0),400)}}return r};
document.body.classList.toggle('kid',on);if(on&&window.Guide&&!Guide.easy)setTimeout(()=>{if(!Guide.easy)Guide.mode()},500);

const css=document.createElement('style');css.textContent=`
@media(max-width:820px){html body.kid.vb #hint{display:none}}html body.kid .q5{display:none}
html body.kid #cams .fun:not(.on):not(.auto),html body.kid #cams .zm{display:none}
html body.kid #tray .it{min-width:118px}html body.kid #tray .it b{font-size:30px}
html body.kid button{font-size:15px}
html body #step.kid5{width:min(420px,calc(100% - 20px));padding:10px 12px;border-width:3px;border-radius:18px;background:color-mix(in srgb,var(--p) 94%,transparent)}
.kid5 .kt{display:flex;align-items:center;gap:8px;font:700 13px var(--rd)}.kid5 .kt span{white-space:nowrap;color:var(--coin)}
.kid5 .kp{flex:1;height:10px;border-radius:9px;background:#0002;overflow:hidden}.kid5 .kp i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#facc15,#22c55e);transition:width .4s}
.kid5 .kb{display:flex;gap:10px;align-items:flex-start;margin-top:8px}.kid5 .ke{font-size:44px;line-height:1;filter:drop-shadow(0 3px 4px #0004);animation:kb5 1.6s ease-in-out infinite}@keyframes kb5{50%{transform:translateY(-4px) rotate(-4deg)}}
.kid5 p{margin:0 0 4px;font-family:var(--rd)}.kid5 .kh{font-size:16px;font-weight:700;line-height:1.35}.kid5 .ka{font-size:14px;color:var(--coin);font-weight:600}.kid5 .kw{font-size:13px;color:var(--bad);font-weight:700}
.kid5 .kl{font:600 13px/1.35 var(--rd);background:#3b82f622;border-radius:10px;padding:0 8px;margin:4px 0}.kid5 .kl:empty{display:none}.kid5 .kl{padding:6px 8px}
.kid5 .kbtn{display:flex;gap:6px;margin-top:6px}.kid5 .kbtn button{flex:1;font-size:15px;padding:8px}
.kid-intro{text-align:center;font-family:var(--rd)}.kid-intro .ki-e{font-size:72px;line-height:1.1;animation:kb5 1.6s ease-in-out infinite}.kid-intro h2{font-size:24px;margin:6px 0}.kid-intro p{font-size:17px;line-height:1.5}
.kid-intro .ki-dots{display:flex;gap:6px;justify-content:center;margin:10px 0}.kid-intro .ki-dots i{width:10px;height:10px;border-radius:50%;background:#0003}.kid-intro .ki-dots i.on{background:var(--ac);width:26px;border-radius:9px}
.kid-intro button.big{font-size:18px;padding:12px 24px}.kparts{list-style:none;padding:0;margin:8px auto;display:inline-flex;flex-direction:column;gap:4px;text-align:left;font-size:15px}
#more .kidt.on{background:linear-gradient(135deg,#fde047,#facc15);color:#3b2a00}`;document.head.appendChild(css);
return{get on(){return on},set,card,say,teach,intro}})();
