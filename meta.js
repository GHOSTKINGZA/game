/* meta.js — ชั้นความสนุกของร้าน: เลเวลร้าน+XP · ภารกิจรายวัน · คอมโบ · ลูกค้าพิเศษ · เหตุการณ์ประจำวัน · อัปเกรดร้าน · เอฟเฟกต์เหรียญ
   โหลดหลัง main.js และต่อเข้ากับของเดิมด้วยการครอบฟังก์ชัน (deliver, ui, startGame, K.customer, xmpOn, pickPaste) ไม่แก้กติกาเดิม */
const Meta=(()=>{
const KEY='pcsim_meta';
const blank=()=>({xp:0,lv:1,combo:0,best:0,day:0,lost:0,quests:[],ev:null,up:{},bank:0,gold:0,used:{},buff:{},perm:{},deco:{}});
const pm=k=>M.perm&&M.perm[k]||0;   /* permanent perks bought in street shops (town.js) */
const bf=k=>M.buff&&M.buff.day===s.day&&M.buff[k]||0;   /* today's buff from a street shop (town.js) */
const M=(()=>{try{return keepTypes(blank(),JSON.parse(localStorage.getItem(KEY)))}catch(e){return blank()}})();M.lv=Math.max(1,Math.floor(M.lv));M.xp=Math.max(0,M.xp);
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}};
const need=l=>150+100*(l-1);
const R=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- ข้อมูลเกม ---------- */
const UP=[
 {id:'sofa',lv:2,cost:8000,ic:'🛋️',n:['โซฟารอคิว','Waiting sofa'],d:['ลูกค้ารอได้นานขึ้น 40%','Customers wait 40% longer']},
 {id:'neon',lv:3,cost:15000,ic:'💡',n:['ป้ายไฟนีออน','Neon sign'],d:['ทิปเพิ่ม 10% ทุกงาน','+10% tip on every job']},
 {id:'tools',lv:4,cost:25000,ic:'🧰',n:['เครื่องมือช่างโปร','Pro toolkit'],d:['XP ทุกงาน +25%','+25% XP per job']},
 {id:'member',lv:5,cost:40000,ic:'💳',n:['ระบบสมาชิก','Membership'],d:['ลูกค้าพิเศษมาบ่อยขึ้น 2 เท่า','Special customers twice as often']},
 {id:'stage',lv:7,cost:80000,ic:'🏆',n:['เวทีโชว์เครื่อง','Showcase stage'],d:['คอมโบสูงสุด x8 (ปกติ x5)','Combo cap x8 (normally x5)']}];
const TYPES={
 vip:{ic:'👑',n:['ลูกค้า VIP','VIP'],tip:.35,xp:1.5,w:8},
 rush:{ic:'⚡',n:['รีบใช้ด่วน','In a rush'],tip:.2,xp:1.3,pat:.6,w:12},
 streamer:{ic:'🎥',n:['สตรีมเมอร์','Streamer'],tip:.1,xp:2,rep:2,w:7},
 student:{ic:'🎒',n:['นักเรียน','Student'],tip:0,xp:1.4,budget:.85,w:12}};
const EVS=[
 {id:'pay',ic:'💸',n:['วันเงินเดือนออก','Payday'],d:['ลูกค้างบสูงขึ้น 25%','Customer budgets +25%']},
 {id:'viral',ic:'📱',n:['คลิปร้านเป็นไวรัล','Shop went viral'],d:['XP ทุกงาน x2','Double XP']},
 {id:'star',ic:'👑',n:['วันคนดังมาเยือน','Celebrity day'],d:['ลูกค้าพิเศษมาบ่อยขึ้นมาก','Lots of special customers']},
 {id:'calm',ic:'☕',n:['วันสบายๆ','Chill day'],d:['ลูกค้าใจเย็น รอได้นานขึ้น','Customers are extra patient']}];
const QP=[
 {id:'deliver',k:[2,3],xp:80,cash:1500,n:k=>[`ส่งมอบงาน ${k} เครื่อง`,`Deliver ${k} builds`]},
 {id:'gradeA',k:[1,2],xp:90,cash:2000,n:k=>[`ได้เกรด A ขึ้นไป ${k} ครั้ง`,`Get grade A or better ${k}×`]},
 {id:'gradeS',k:[1],xp:150,cash:3000,n:()=>['ได้เกรด S หนึ่งครั้ง','Get one grade S']},
 {id:'earn',k:[20000,40000],xp:100,cash:2000,n:k=>[`รายได้วันนี้ ${baht(k)}`,`Earn ${baht(k)} today`]},
 {id:'special',k:[1],xp:90,cash:1500,n:()=>['รับงานลูกค้าพิเศษ (👑⚡🎥🎒)','Serve a special customer (👑⚡🎥🎒)']},
 {id:'combo',k:[3],xp:120,cash:2500,n:k=>[`ทำคอมโบให้ถึง x${k}`,`Reach a x${k} combo`]},
 {id:'xmp',k:[1],xp:60,cash:800,n:()=>['เปิด XMP ในไบออส','Enable XMP in the BIOS']},
 {id:'repair',k:[1,2],xp:100,cash:1500,n:k=>[`ซ่อมหรืออัปเกรดเครื่องลูกค้า ${k} งาน`,`Repair or upgrade ${k} customer PCs`]},
 {id:'pea',k:[2],xp:60,cash:800,n:k=>[`ทาซิลิโคนเม็ดถั่วถูกต้อง ${k} ครั้ง`,`Apply a pea-sized paste dot ${k}×`]}];
const ev=()=>EVS.find(e=>e.id==M.ev);
const comboCap=()=>M.up.stage?8:5;

/* ---------- เอฟเฟกต์ ---------- */
const _fan=UI4.fanfare;   /* the original; level-ups and upgrades use it so they never eat the delivery summary */
const css=document.createElement('style');css.textContent=`
.meta4{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}
.meta4 .lvrow{display:flex;align-items:center;gap:8px}.meta4 .lvrow b{white-space:nowrap}.meta4 .lvrow small{white-space:nowrap;opacity:.75}
.xpbar{flex:1;height:10px;border-radius:6px;background:#0003;overflow:hidden}.xpbar i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#facc15);transition:width .5s}
.ev4{font-size:12px;padding:5px 8px;border-radius:8px;background:#7c3aed22;border:1px dashed #7c3aed88}
.combo4{font-weight:700;color:#ea580c;animation:cmb 1s ease-in-out infinite}@keyframes cmb{50%{transform:scale(1.06)}}
.q4{display:flex;gap:6px;align-items:center;font-size:12px;padding:3px 0}.q4 em{font-style:normal;width:18px;text-align:center}.q4.d{opacity:.55;text-decoration:line-through}.q4 span{flex:1}.q4 small{white-space:nowrap;opacity:.8}
.meta4 button.up4{width:100%}
.coin4{position:fixed;z-index:60;font-size:22px;pointer-events:none;transition:transform .8s cubic-bezier(.5,-.4,.6,1),opacity .8s}
.pop4{position:fixed;z-index:61;left:50%;top:38%;transform:translate(-50%,-50%);pointer-events:none;font-weight:800;font-size:28px;color:#facc15;text-shadow:0 3px 0 #92400e,0 0 18px #000a;animation:pop4 1.6s ease-out forwards;white-space:nowrap}
@keyframes pop4{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}70%{opacity:1}100%{opacity:0;transform:translate(-50%,-90%) scale(1)}}
.lv4{position:fixed;inset:0;z-index:62;display:flex;align-items:center;justify-content:center;pointer-events:none}
.lv4 div{padding:18px 28px;border-radius:16px;background:#1e1b4bee;color:#fff;text-align:center;border:3px solid #facc15;box-shadow:0 0 40px #facc1588;animation:pop4 3s ease-out forwards}
.lv4 b{display:block;font-size:30px;color:#facc15}
.conf4{position:fixed;top:-12px;z-index:62;width:9px;height:14px;pointer-events:none;animation:fall4 linear forwards}@keyframes fall4{to{transform:translateY(110vh) rotate(720deg)}}
.bonus4{margin-top:8px;padding:8px;border-radius:10px;background:#facc1522;border:1px solid #facc1577;font-size:14px}.bonus4 div{display:flex;justify-content:space-between}
.up4l{display:flex;gap:10px;align-items:center;padding:8px;border-radius:10px;margin:6px 0;background:#0001}.up4l b{font-size:26px}.up4l span{flex:1}.up4l.lock{opacity:.5}
@media(prefers-reduced-motion:reduce){.coin4,.pop4,.lv4 div,.conf4,.combo4{animation:none!important;transition:none!important}}`;
document.head.appendChild(css);
function pop(t){const e=document.createElement('div');e.className='pop4';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),1700)}
function coins(n){const to=document.querySelector('#hd .money');if(!to)return;const r=to.getBoundingClientRect();
 for(let i=0;i<n;i++){const c=document.createElement('div');c.className='coin4';c.textContent='🪙';c.style.left=innerWidth/2+(Math.random()-.5)*160+'px';c.style.top=innerHeight/2+(Math.random()-.5)*90+'px';document.body.appendChild(c);
  setTimeout(()=>{c.style.transform=`translate(${r.left+r.width/2-parseFloat(c.style.left)}px,${r.top-parseFloat(c.style.top)}px) scale(.5)`;c.style.opacity='.3';if(i%3==0&&UI4.coin)UI4.coin()},60+i*55);setTimeout(()=>c.remove(),1100+i*55)}}
function confetti(){const C=['#f43f5e','#facc15','#22c55e','#3b82f6','#a855f7'];for(let i=0;i<60;i++){const c=document.createElement('div');c.className='conf4';c.style.left=Math.random()*100+'vw';c.style.background=R(C);c.style.animationDuration=1.6+Math.random()*1.6+'s';c.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3800)}}

/* ---------- XP / เลเวล / ภารกิจ ---------- */
function addXP(x){M.xp+=Math.round(x);let up=0;while(M.xp>=need(M.lv)){M.xp-=need(M.lv);M.lv++;up++;const cash=M.lv*2000;s.money+=cash;
  const unl=UP.filter(u=>u.lv==M.lv);setTimeout(()=>{confetti();_fan();const b=document.createElement('div');b.className='lv4';
   b.innerHTML=`<div><b>🎉 ${L(['ร้านเลเวล','Shop level'])} ${M.lv}!</b>${L(['รางวัล','Reward'])} +${baht(cash)}${unl.length?`<br>🔓 ${L(['ปลดล็อก','Unlocked'])}: ${unl.map(u=>u.ic+' '+L(u.n)).join(', ')}`:''}</div>`;document.body.appendChild(b);setTimeout(()=>b.remove(),3100)},up*900+600)}}
function prog(id,v=1,set=false){M.quests.forEach(q=>{if(q.id!=id||q.done)return;q.p=set?Math.max(q.p,v):q.p+v;if(q.p>=q.k){q.p=q.k;q.done=1;const d=QP.find(x=>x.id==id);s.money+=d.cash;addXP(d.xp);
  toast('🎯 '+L(['ภารกิจสำเร็จ: ','Quest done: '])+L(d.n(q.k))+` · +${baht(d.cash)} · +${d.xp} XP`);pop('🎯 +'+d.xp+' XP')}});keep()}
function newDay(){M.day=s.day;M.lost=0;M.ev=Math.random()<.35?null:R(EVS).id;
 const pool=QP.slice().sort(()=>Math.random()-.5).slice(0,3);M.quests=pool.map(q=>({id:q.id,k:R(q.k),p:0,done:0}));keep();
 const e=ev();if(e)setTimeout(()=>toast(e.ic+' '+L(['เหตุการณ์วันนี้: ','Today: '])+L(e.n)+' — '+L(e.d)),3800)}

/* ---------- ลูกค้าพิเศษ ---------- */
const _cust=K.customer;
K.customer=function(money,used=[]){const cu=_cust.call(this,money,used.map(n=>String(n).replace(/^\S+ /,'')));
 const boost=(M.up.member?2:1)*(M.ev=='star'?3:1)*(bf('special')||1)*(1+pm('special')),roll=Math.random()*100;let acc=0;
 const tot=Object.values(TYPES).reduce((s,T)=>s+T.w*boost,0),cap=tot>55?55/tot:1;   /* special customers at most 55%: on boosted days they used to crowd out every repair/upgrade job */
 for(const t in TYPES){acc+=TYPES[t].w*boost*cap;if(roll<acc){const T=TYPES[t];cu.tag=t;cu.name=[T.ic+' '+cu.name[0],T.ic+' '+cu.name[1]];if(T.budget)cu.budget=Math.ceil(cu.budget*T.budget/500)*500;break}}
 if(M.ev=='pay')cu.budget=Math.ceil(cu.budget*1.25/500)*500;
 const r=Math.random();if(!cu.tag&&r<.45){const sp=K.auto({use:cu.use,cpuBr:cu.cpuBr,gpuBr:cu.gpuBr,rgb:false,mon:false,cheap:true});
  if(sp){sp.hdd=Math.random()<.5;const kind=r<.28?'repair':'upgrade';cu.job={kind,spec:sp};
   if(kind=='repair'){const pool=Object.keys(FAULTS).filter(f=>FAULTS[f].ok(sp)).sort(()=>Math.random()-.5);cu.job.faults=pool.slice(0,M.lv>=3&&Math.random()<.5?2:1);cu.budget=700+600*cu.job.faults.length}
   else{cu.job.part=sp.gpu&&Math.random()<.6?'gpu':'ram';cu.budget=600}
   const ic=kind=='repair'?'🔧':'⬆️';cu.name=[ic+' '+cu.name[0],ic+' '+cu.name[1]]}}
 return cu};

/* ---------- งานซ่อม / อัปเกรด (ลูกค้าเอาเครื่องมาเอง) ---------- */
const FAULTS={
 ram:{ok:()=>true,say:['เปิดเครื่องแล้วจอดำ มีเสียงบี๊บยาวๆ','It powers on to a black screen with long beeps'],
  do(){const k=[1,2,3,4].map(i=>'ram'+i).find(k=>s.inst[k]);if(!k)return;const v=s.var[k];s.own[v]=(s.own[v]||0)+1;delete s.inst[k];delete s.var[k]}},
 eps:{ok:()=>true,say:['กดเปิดแล้วพัดลมหมุน แต่ไม่ขึ้นอะไรเลย','Fans spin when I press power, but nothing else happens'],do(){delete s.cab.eps}},
 pcie:{ok:sp=>!!sp.gpu,say:['เครื่องติด แต่จอบอกว่าไม่มีสัญญาณ','It turns on, but the monitor says no signal'],do(){if(s.cab.pcie)delete s.cab.pcie;else delete s.cab.eps}},
 gpu:{ok:sp=>!!sp.gpu,say:['เพิ่งย้ายบ้านมา ภาพขึ้นบ้างไม่ขึ้นบ้าง','Since I moved house the picture comes and goes'],do(){for(const k in s.scr)if(k.startsWith('gpu'))s.scr[k]=0}},
 paste:{ok:()=>true,say:['เล่นเกมไปสักพัก เครื่องร้อนจนดับเอง','After a while of gaming it overheats and shuts down'],do(){delete s.inst.paste;delete RL().paste}},
 acsw:{ok:()=>true,say:['กดปุ่มเปิดแล้วเงียบสนิท ไฟอะไรก็ไม่ติด','I press power and nothing happens, not a single light'],do(){s.io.sw=0}},
 lan:{ok:()=>true,say:['เครื่องใช้ได้ แต่เข้าอินเทอร์เน็ตไม่ได้','It works, but there is no internet'],do(){delete s.io.lan;delete s.io.wifi}},
 sata:{ok:sp=>!!sp.hdd,say:['ไดรฟ์ D: ที่เก็บรูปกับงานหายไปจากเครื่อง','My D: drive with photos and work has vanished'],do(){delete s.cab.sata}},
 nvme:{ok:()=>true,say:['บางวันเปิดมาขึ้นว่าหาไดรฟ์บูตไม่เจอ','Some days it says no boot drive found'],do(){for(const k in s.scr)if(k.startsWith('nvme'))s.scr[k]=0}}};
/* ประกอบเครื่องของลูกค้าให้ครบก่อน (ลูกค้าเป็นคนจ่ายชิ้นส่วนเดิม) แล้วค่อยทำให้เสีย */
function prebuild(){const m0=s.money,q=O(),own=id=>{if(!(s.own[id]>0)&&buy(id))s.own[id]=(s.own[id]||0)+1},put=id=>{own(id);place(id)};
 const r=RL();r.cpu=1;r.paste='pea';r.disp='gpu';s.panelOn=false;
 put('psu');Guide.screwAll();put(q.b=='i'?'mbI':'mbA');Guide.screwAll();put(q.b=='i'?'cpuI':'cpuA');put('paste');put('cooler');
 const rid=q.m=='D4'?'rD4':'rD5';for(let i=0;i<q.ram;i++)put(rid);put('nvme');if(q.gpu)put('gpu');Guide.screwAll();
 while(s.fn<CS().slots){const n=s.fn;own('fan');place('fan');if(s.fn==n)break}
 RQ().forEach(c=>{try{if(!s.cab[c])connect(c)}catch(e){}});IO.all();
 s.money=m0;s.spent=0;s.sel=null;s.hold=null}
function takeJob(p){const cu=p.cu,jb=cu.job;if(s.job)return;unmodal();
 startJob({mode:'shop',repair:jb.kind,cust:cu,look:p.look,spec:jb.spec,quote:0,deposit:0,upfront:0,limit:cu.limit||360,left:cu.limit||360});
 setView('bench');prebuild();
 let fee;if(jb.kind=='repair'){jb.faults.forEach(f=>FAULTS[f].do());fee=cu.budget}
 else{if(jb.part=='gpu'){delete s.inst.gpu;delete s.var.gpu;delete s.cab.pcie;delete RL().disp;for(const k in s.scr)if(k.startsWith('gpu'))delete s.scr[k]}
  else for(let i=1;i<=4;i++){delete s.inst['ram'+i];delete s.var['ram'+i]}
  const id=jb.part=='gpu'?'gpu':(O().m=='D4'?'rD4':'rD5');fee=Math.round((pr(id)*(jb.part=='gpu'?1:O().ram)*1.1+cu.budget)/10)*10}
 s.job.quote=fee;s.panelOn=true;s.booted=false;s.pw=false;s.res=null;
 if(typeof Shop!='undefined')Shop.accept(p);
 toast(jb.kind=='repair'?'🔧 '+L(['ถอดแผงข้าง แล้วกดเปิดเครื่องเพื่อดูรหัสข้อผิดพลาด','Open the case and press power to read the error code']):'⬆️ '+L(['ถอดชิ้นเก่าออกแล้ว ซื้อชิ้นใหม่ในถาดมาใส่','The old part is out — buy the new one from the tray']));ui()}
const _talk=window.talk;
window.talk=function(p){if(!p||!p.cu||!p.cu.job)return _talk.apply(this,arguments);const cu=p.cu,jb=cu.job,f=cu.female;
 const say=jb.kind=='repair'?[`สวัสดี${f?'ค่ะ':'ครับ'} เครื่อง${f?'หนู':'ผม'}มีปัญหา: ${jb.faults.map(x=>FAULTS[x].say[0]).join(' แล้วก็')} ช่วยดูให้หน่อย`,`Hi! My PC has a problem: ${jb.faults.map(x=>FAULTS[x].say[1].toLowerCase()).join(', and ')}. Can you take a look?`]
  :jb.part=='gpu'?[`อยากอัปเกรดการ์ดจอเป็น ${K.get(jb.spec.gpu).name} ${f?'ค่ะ':'ครับ'}`,`I'd like to upgrade my graphics card to a ${K.get(jb.spec.gpu).name}`]:[`อยากเพิ่มแรมเป็น ${jb.spec.qty} แท่ง ${f?'ค่ะ':'ครับ'}`,`I'd like to upgrade to ${jb.spec.qty} sticks of RAM`];
 modal(`<b>🙋 ${L(cu.name)}</b><div class="speech">${L(say)}</div><p>${jb.kind=='repair'?`🔧 ${L(['ค่าซ่อม','Repair fee'])} <b>${baht(cu.budget)}</b>`:`⬆️ ${L(['ค่าแรง','Labour'])} ${baht(cu.budget)} + ${L(['ค่าชิ้นส่วนใหม่ (+10%)','new part (+10%)'])}`}</p>${s.job?`<div class="w">${L(['มีงานค้างอยู่บนโต๊ะ ต้องส่งมอบหรือยกเลิกก่อน','Finish or cancel the current job first'])}</div>`:''}<div class="center"><button class="go" id="take" ${s.job?'disabled':''}>${jb.kind=='repair'?'🔧 '+L(['รับซ่อม','Take the repair']):'⬆️ '+L(['รับอัปเกรด','Take the upgrade'])}</button> <button id="no">${L(['ปฏิเสธ','Decline'])}</button> <button onclick="unmodal()">${L(['ไว้ก่อน','Later'])}</button></div>`);
 $('take').onclick=()=>takeJob(p);$('no').onclick=()=>{unmodal();Shop.decline(p)}};

/* ---------- ส่งมอบงาน: คอมโบ ทิป XP ---------- */
let pending=null;
const _del=window.deliver;
window.deliver=function(){const j=s.job,r=s.res,jobs=s.jobs,m0=s.money,rep0=s.rep;_del.apply(this,arguments);
 if(s.jobs===jobs||!j||j.mode!='shop'||!r)return;
 const T=TYPES[j.cust&&j.cust.tag]||{},got=s.money-m0,stars=s.rep-rep0;
 M.combo=Math.min(comboCap(),M.combo+1);M.best=Math.max(M.best,M.combo);
 const bonus=Math.round(got*.1*(M.combo-1)/10)*10,tip=Math.round(j.quote*((T.tip||0)+(M.up.neon?.1:0)+(M.up.uniform?.05:0)+bf('tip')+pm('tip'))/10)*10;
 s.money+=bonus+tip;if(s.today)s.today.earned+=bonus+tip;if(T.rep)s.rep+=T.rep;
 const xp=Math.round((40+stars*20+({S:60,A:35,B:15,C:0}[r.g]||0))*(T.xp||1)*(M.up.tools?1.25:1)*(M.ev=='viral'?2:1)*(bf('xp')||1)*(1+pm('xp')));
 pending={xp,bonus,tip,combo:M.combo,T};
 prog('deliver');if(r.g=='A'||r.g=='S')prog('gradeA');if(r.g=='S')prog('gradeS');if(T.ic)prog('special');if(j.repair)prog('repair');prog('combo',M.combo,true);if(s.today)prog('earn',s.today.earned,true);
 addXP(xp);keep();if(typeof save=='function')save();ui()};
/* กล่องสรุปตอนลูกค้ามารับเครื่อง: เติมโบนัสต่อท้าย */
UI4.fanfare=function(){_fan.apply(this,arguments);if(!pending)return;
 setTimeout(()=>{const d=document.querySelector('#cz .done4');if(!d||!pending)return;const p=pending;pending=null;d.insertAdjacentHTML('beforeend',`<div class="bonus4">${p.combo>1?`<div><span>🔥 ${L(['คอมโบ','Combo'])} x${p.combo}</span><b>+${baht(p.bonus)}</b></div>`:''}${p.tip?`<div><span>${p.T.ic||'💡'} ${L(['ทิป','Tip'])}</span><b>+${baht(p.tip)}</b></div>`:''}<div><span>⭐ XP</span><b>+${p.xp}</b></div></div>`);
  coins(Math.min(14,4+p.combo*2));pop(p.combo>1?`🔥 x${p.combo} COMBO!`:`+${p.xp} XP`)},0)};

/* ---------- ฮุกเล็กๆ สำหรับภารกิจ ---------- */
const _xmp=window.xmpOn;if(_xmp)window.xmpOn=function(){const was=RL().xmp;_xmp.apply(this,arguments);if(!was&&RL().xmp)prog('xmp')};
const _paste=window.pickPaste;if(_paste)window.pickPaste=function(k){_paste.apply(this,arguments);if(k=='pea')prog('pea')};
addEventListener('newshop',()=>{const inv=M.inv;for(const k in M)if(k!='inv')delete M[k];Object.assign(M,blank(),{goldP:40000});if(inv)inv.length=0;rmUps();keep()});   /* only once the player has really confirmed: this used to wipe the level and upgrades even after Cancel */

/* ---------- อัปเกรดร้าน (มีของจริงในฉาก) ---------- */
const objs={};
function mk(id){if(objs[id]||typeof Shop=='undefined')return;const S=Shop.scene,g=new THREE.Group(),m=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o)),bx=(w,h,d,c,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),c);b.position.set(x,y,z);b.castShadow=true;g.add(b);return b};
 if(id=='sofa'){const f=m(0x7c3aed),l=m(0x2b2f36);bx(1.6,.42,.7,f,0,.32,0);bx(1.6,.5,.18,f,0,.72,-.28);bx(.18,.32,.7,f,-.79,.55,0);bx(.18,.32,.7,f,.79,.55,0);[-.7,.7].forEach(x=>bx(.08,.12,.6,l,x,.06,0));g.rotation.y=Math.PI/2;g.position.set(-2.25,0,-2.5)}
 else if(id=='neon'){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font='bold 70px "Sign Mitr",sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff2bd6';x.shadowBlur=22;x.fillStyle='#ffe4fa';x.fillText('PC • OPEN 24H',256,66);
  const t=new THREE.CanvasTexture(c),p=new THREE.Mesh(new THREE.PlaneGeometry(2,.5),new THREE.MeshBasicMaterial({map:t,transparent:true}));g.add(p);g.position.set(3.4,3.25,-4.78)}
 else if(id=='stage'){const gl=m(0x111827,{metalness:.5}),rim=m(0x22d3ee,{emissive:0x22d3ee,emissiveIntensity:.8});const b=new THREE.Mesh(new THREE.CylinderGeometry(.75,.8,.18,24),gl);b.position.y=.09;g.add(b);const r=new THREE.Mesh(new THREE.TorusGeometry(.77,.03,6,32),rim);r.rotation.x=Math.PI/2;r.position.y=.18;g.add(r);g.position.set(-3.4,0,2.4)}
 else return;objs[id]=g;S.add(g);Shop.renav()}
function rmUps(){for(const k in objs){objs[k].parent&&objs[k].parent.remove(objs[k]);delete objs[k]}}
function buyUp(id){const u=UP.find(x=>x.id==id);if(!u||M.up[id]||M.lv<u.lv)return;if(s.money<u.cost){toast(L(['เงินไม่พอ','Not enough money']));bad();return}
 s.money-=u.cost;M.up[id]=1;mk(id);keep();if(typeof save=='function')save();_fan();confetti();pop(u.ic+' '+L(u.n));ui();shop()}
function shop(){modal(`<h2>🛠 ${L(['อัปเกรดร้าน','Shop upgrades'])}</h2><p class="mu">${L(['ร้านเลเวล','Shop level'])} ${M.lv} · ${baht(s.money)}</p>${UP.map(u=>{const own=M.up[u.id],lock=M.lv<u.lv;
  return `<div class="up4l ${lock?'lock':''}"><b>${u.ic}</b><span><strong>${L(u.n)}</strong><br><small>${L(u.d)}</small></span>${own?`<em class="okc">✓ ${L(['มีแล้ว','Owned'])}</em>`:lock?`<small>🔒 Lv.${u.lv}</small>`:`<button class="go" onclick="Meta.buy('${u.id}')" ${s.money<u.cost?'disabled':''}>${baht(u.cost)}</button>`}</div>`}).join('')}<div class="center"><button onclick="unmodal()">${L(['ปิด','Close'])}</button></div>`)}

/* ---------- แผงด้านข้าง ---------- */
function html(){const e=ev(),dn=M.quests.filter(q=>q.done).length;
 return `<div class="meta4"><div class="lvrow"><b>🏪 Lv.${M.lv}</b><div class="xpbar"><i style="width:${Math.min(100,M.xp/need(M.lv)*100)}%"></i></div><small>${M.xp}/${need(M.lv)} XP</small></div>`+
 (e?`<div class="ev4">${e.ic} <b>${L(e.n)}</b> · ${L(e.d)}</div>`:'')+(M.combo>1?`<div class="combo4">🔥 ${L(['คอมโบ','Combo'])} x${M.combo} · ${L(['โบนัส','bonus'])} +${(M.combo-1)*10}%</div>`:'')+
 (M.quests.length?`<details class="sec q5" ${s.qOpen?'open':''} ontoggle="s.qOpen=this.open"><summary><h3>🎯 ${L(['ภารกิจวันนี้','Daily quests'])}<i>${dn}/${M.quests.length}</i></h3></summary>${M.quests.map(q=>{const d=QP.find(x=>x.id==q.id);return d?`<div class="q4 ${q.done?'d':''}"><em>${q.done?'✅':'⬜'}</em><span>${L(d.n(q.k))}</span><small>${q.id=='earn'?baht(q.p):q.p}/${q.id=='earn'?baht(q.k):q.k}</small></div>`:''}).join('')}</details>`:'')+
 (s.view!='bench'?`<button class="up4" onclick="Meta.shop()">🛠 ${L(['อัปเกรดร้าน','Upgrades'])}${UP.some(u=>!M.up[u.id]&&M.lv>=u.lv&&s.money>=u.cost)?' 🔴':''}</button>`:'')+`</div>`}
const _ui=window.ui;window.ui=function(){_ui.apply(this,arguments);const sd=$('side');if(sd&&s.started!==false)sd.insertAdjacentHTML('afterbegin',html())};

/* ---------- ทุกครึ่งวินาที: วันใหม่ ลูกค้าเดินออก ความอดทน ---------- */
setInterval(()=>{if(typeof s=='undefined'||!s.today)return;
 if(s.day!==M.day){newDay();ui()}
 if(s.today.lost>M.lost){M.lost=s.today.lost;if(M.combo>1){toast('💔 '+L(['คอมโบหลุด! ลูกค้ารอนานจนเดินออก','Combo broken! A customer walked out']));tone(196,.3,'sawtooth',.04)}M.combo=0;keep();ui()}
 Shop.queue().forEach(p=>{if(!p.ready||p.pat==null||p._m)return;p._m=1;const T=TYPES[p.cu&&p.cu.tag]||{},f=(T.pat||1)*(M.up.sofa?1.4:1)*(M.ev=='calm'?1.3:1)*(bf('pat')||1)*(1+pm('pat'));p.pat*=f;p.patMax*=f})},500);
Object.keys(M.up).forEach(mk);
return{shop,buy:buyUp,get state(){return M},addXP,prog,FAULTS,confetti}})();
