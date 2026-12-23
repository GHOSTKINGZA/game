/* guide.js — ตัวช่วยโต๊ะประกอบ: แถบขั้นตอน ลูกศรชี้ คำเตือน กล้องตามขั้นตอน ย้อนกลับ โหมดง่าย/โหมดจริง
   ไม่แตะกติกาเกม อ่านสถานะจาก s, steps(), P, C เท่านั้น */
const Guide=(()=>{
const KEY='pcsim2_easy';
let easy=true;try{easy=localStorage.getItem(KEY)!=='0'}catch(e){}
const logv=[];let lastAct=0,quacked=false,lastJob=null,lastI=-2,sig='',shk=0;
const pinEl=document.createElement('div');pinEl.id='pin';$('hint').parentNode.appendChild(pinEl);
const stepEl=document.createElement('div');stepEl.id='step';$('hint').parentNode.appendChild(stepEl);

/* ---------- ถาดชิ้นส่วน: เรียงตามลำดับประกอบ + แบ่งกลุ่ม ---------- */
const GR=[
 [['🏗 โครงเครื่อง','Frame'],['psu','mbI','mbA'],['โครง','Frame']],
 [['🧠 ซีพียู + ระบายความร้อน','CPU + cooling'],['cpuI','cpuA','paste','cooler'],['ซีพียู','CPU']],
 [['💾 แรม / SSD / การ์ดจอ','RAM / SSD / GPU'],['rD4','rD5','nvme','gpu'],['แรม·จอ','RAM']],
 [['✨ เสริม','Extras'],['fan','led'],['เสริม','Extra']]];
const ORDER=GR.flatMap(g=>g[1]),seen=new Set();
const gi=k=>{const i=GR.findIndex(g=>g[1].includes(k));return i<0?3:i};
let cat=null;
const sortAll=a=>a.slice().sort((x,y)=>{const i=ORDER.indexOf(x),j=ORDER.indexOf(y);return (i<0?99:i)-(j<0?99:j)});
function activeCat(keys){if(cat!=null)return cat;const nk=nextKey();if(nk&&keys.includes(nk))return gi(nk);const f=keys.find(k=>!got(k));return f?gi(f):0}
const sort=a=>{const keys=sortAll(a),c=activeCat(keys);return keys.filter(k=>gi(k)==c)};
const hdr=()=>'',end=()=>'';
function chips(a){const keys=sortAll(a),c=activeCat(keys);
 return `<span class="cats">${GR.map((g,i)=>{const ks=keys.filter(k=>gi(k)==i);if(!ks.length)return '';const d=ks.filter(k=>got(k)).length,nx=nextKey()&&ks.includes(nextKey());
  return `<button class="cat ${i==c?'on':''} ${nx&&i!=c?'nx':''}" title="${L(g[0])}" onclick="Guide.setCat(${i})"><em>${L(g[0]).split(' ')[0]}</em><span class="ln">${L(g[0]).replace(/^\S+ /,'')}</span><span class="sn">${L(g[2])}</span><i>${d}/${ks.length}</i></button>`}).join('')}</span>`}
const lock=k=>easy&&!!P[k]&&!!P[k].need&&!s.inst[P[k].need];

/* ---------- ขั้นตอนปัจจุบัน ---------- */
const trayKey=k=>k=='mobo'?(O().b=='i'?'mbI':'mbA'):k=='cpu'?(O().b=='i'?'cpuI':'cpuA'):k=='ram'?(O().m=='D4'?'rD4':'rD5'):k;
const done=k=>k=='ram'?ramN()>=O().ram:got(trayKey(k));
const pname=k=>{const t=trayKey(k);if(t=='paste')return L(['ซิลิโคน','thermal paste']);try{const x=partFor(t);return k=='case'?L(x.n):x.name}catch(e){return t}};
function groups(){const q=O(),p=spec(),g=[['panel'],['psu'],['mobo'],['cpu'],['paste','cooler'],['ram'],q.gpu?['nvme','gpu']:['nvme'],['fan'],['cab']];
 if(p.strip||K.DESK.some(k=>p[k]))g.push(['extra']);g.push(['rear'],['power']);return g}
const FOCUS={panel:'all',psu:'psu',mobo:'mobo',cpu:'cpu',paste:'cpu',cooler:'cpu',ram:'ramgpu',nvme:'ramgpu',gpu:'ramgpu',fan:'all',cab:'all',extra:'desk',rear:'desk',power:'desk'};
const zc=z=>({x:z[0]+z[2]/2,y:z[1]+z[3]/2});
function info(){if(!s.job)return null;
 const st=steps(),n=st.length,i=st.findIndex(x=>!x[1]());
 const r={i,n,title:i>=0?st[i][0]:['ครบทุกขั้นตอนแล้ว','All steps done'],act:null,pin:null,focus:'all',warn:[]};
 if(i<0){r.act=s.booted?['เสร็จแล้ว! กดปุ่ม “ส่งมอบ”','All done! Press “Deliver”']:null;return r}
 const loose=screws().find(q=>(s.scr[q.k]||0)<100);
 const grp=groups()[i];let key=grp[0];
 if(s.inst.cooler&&!s.inst.paste)r.warn.push(['ยังไม่ได้ทาซิลิโคน — CPU อาจร้อนเกิน (ถอดคูลเลอร์ แล้วทาก่อนติดใหม่)','No thermal paste — the CPU may overheat (remove the cooler and paste first)']);
 if(s.fail)r.warn.push(['เปิดเครื่องไม่ติด — ดูรหัสบนหน้าจอ แล้วตรวจชิ้นส่วนและสาย','Power-on failed — read the code on screen, then check parts and cables']);
 if(loose&&key!='panel'){
  r.act=['กดค้างที่สกรูที่เรืองแสง (เหลืออีก '+screws().filter(q=>(s.scr[q.k]||0)<100).length+' ตัว)','Hold on a glowing screw ('+screws().filter(q=>(s.scr[q.k]||0)<100).length+' left)'];
  r.pin={x:loose.x,y:loose.y,t:['ขันตรงนี้','Screw here']};r.key='driver';r.focus=FOCUS[key];return r}
 if(key=='panel'){r.act=['กดปุ่ม “ถอดแผงข้างเคส” ใต้ภาพ','Press “Remove panel” under the picture'];return r}
 if(key=='cab'){const id=RQ().find(c=>!s.cab[c]);if(id){r.act=['ลากจากพอร์ตที่กะพริบ “'+C[id].n[0]+'” ไปยังช่องเสียบ','Drag from the pulsing “'+C[id].n[1]+'” port to its socket'];r.pin={x:C[id].a[0],y:C[id].a[1],t:['เริ่มตรงนี้','Start here']};r.key=id;r.tab='cables'}
  else r.act=['เสียบสายครบแล้ว','All cables plugged'];r.focus='all';return r}
 if(key=='extra'){const p=spec();
  if(p.strip&&!s.led)r.act=['เปิดแท็บ 🌈 RGB แล้วกดติดแถบไฟ','Open 🌈 RGB and install the light strip'];
  else{const k=K.DESK.find(k=>p[k]&&!s.desk[k]);r.key=k;r.tab='parts';r.act=k?['เลือก “'+K.get(p[k]).name+'” ในถาดเพื่อวางบนโต๊ะ','Pick “'+K.get(p[k]).name+'” in the tray to place it on the desk']:['เกือบเสร็จแล้ว','Almost done']}
  r.focus='desk';return r}
 if(key=='rear'){r.act=['กดปุ่ม “🔌 หลังเครื่อง” ในแถบล่าง แล้วเสียบสายไฟ AC · เปิดสวิตช์ PSU · สายจอ · USB · LAN หรือ Wi-Fi','Press “🔌 Rear I/O” in the bottom bar, then plug AC · flip the PSU switch · display · USB · LAN or Wi-Fi'];r.key='io';r.focus='desk';return r}
 if(key=='power'){r.act=['กดปุ่ม ⏻ เปิดเครื่อง','Press ⏻ Power on'];r.focus='desk';
  if(RQ().some(id=>s.cab[id]&&!s.cab[id].neat&&!s.cab[id].w))r.warn.push(['ยังมีสายที่ไม่ได้จัด: แตะที่สาย หรือกด 🪄 จัดให้อัตโนมัติ ในแท็บสายในเคส (คะแนนจัดสายจะไม่เต็ม)','Some cables are untidy: tap a cable or press 🪄 Auto-tidy in the Cables tab (lower cable score)']);return r}
 const k=grp.find(x=>!done(x));if(!k)return r;key=k;r.focus=FOCUS[k]||'all';
 const t=trayKey(k),nm=pname(k);r.key=t;r.tab='parts';
 const off=k=='paste'&&s.inst.cooler;   /* cooler on, no paste under it (the overheating repair): it has to come off first */
 if(off){r.key='pull';r.act=['ถอดชุดระบายความร้อนออกก่อน: เลือก ✋ ถอด แล้วแตะที่พัดลมซีพียู','Take the CPU cooler off first: pick ✋ Remove, then tap the cooler']}
 else if(k=='paste'){r.act=s.sel=='paste'?['ลากไปวางที่กรอบกลางซีพียู','Drag it onto the CPU outline']:['เลือก “ซิลิโคน” ในถาด แล้ววางที่ซีพียู','Pick “thermal paste” in the tray and put it on the CPU']}
 else r.act=s.sel==t?['ลากไปวางที่กรอบเรืองแสง (หรือคลิกที่กรอบ)','Drag it to the glowing outline (or click the outline)']:['ลาก “'+nm+'” ไปวางที่กรอบเรืองแสง','Drag “'+nm+'” to the glowing outline'];
 try{const z=P[t].z;if(z)r.pin=Object.assign(zc(z),{t:off?['ถอดตรงนี้','Take this off']:['วางที่นี่','Drop here']})}catch(e){}
 return r}

/* ---------- วาดแถบด้านบน + ลูกศรชี้ ---------- */
const esc=t=>String(t).replace(/[<>&]/g,'');
function render(r){
 if(!r){stepEl.style.display='none';return}
 if(window.Kid&&Kid.on){stepEl.style.display='block';stepEl.className='kid5';stepEl.innerHTML=Kid.card(r,groups());return}stepEl.className='';   /* beginner mode: a bigger, friendlier card */
 const pct=Math.round(Math.min(r.i<0?r.n:r.i,r.n)/r.n*100);
 stepEl.style.display='block';
 stepEl.innerHTML=`<div class="sb"><b>${r.i<0?'✓':L(['ขั้นที่','Step'])+' '+(r.i+1)+'/'+r.n}</b> <span>${esc(L(r.title))}</span></div><div class="pb"><i style="width:${pct}%"></i></div>`
  +(easy&&r.act?`<div class="sa">👉 ${esc(L(r.act))}</div>`:'')
  +(easy?r.warn.map(w=>`<div class="sw">⚠ ${esc(L(w))}</div>`).join(''):'')}
function frame(dt,T){
 const on=s.view=='bench'&&s.job&&!PC.isOpen;
 if(!on){lastAct=T;pinEl.style.display='none';stepEl.style.display='none';return}
 if(s.job!==lastJob){lastJob=s.job;s.autoBuilt=false;logv.length=0;lastI=-2;sig=''}
 if(!frame.n||T-frame.n>.2){frame.n=T;const r=info();frame.r=r;
  const g=JSON.stringify([r&&r.i,r&&r.act,r&&r.warn,easy,s.lang,s.sel,s.booted]);
  if(g!==sig){sig=g;render(r);ui2(r)}
  if(r&&r.i!==lastI){lastI=r.i;cat=null;if(easy&&r.i>=0){if(!s.rear)setCam(r.focus);if(r.tab&&s.tab!=r.tab){s.tab=r.tab;sig=''}}}
  frame.r=r}
 if(easy&&s.sel=='driver'&&!s.hold&&!looseN()){s.sel=null;say(['ขันสกรูครบแล้ว ✓','All screws are tight ✓']);ui()}   /* put the screwdriver down, so the parts come back */
 if(shk>0){shk-=dt;if(shk<=0){stepEl.classList.remove('shk');$('tray').classList.remove('bad')}}
 const r=frame.r,vis=easy&&r&&r.pin&&!s.rear&&(!s.panelOn||r.i<=0)&&!Menu.isOpen&&!PC.isOpen;
 if(vis){const v=V3(r.pin.x,r.pin.y,.6).project(cam);
  if(v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05){pinEl.style.display='block';pinEl.style.left=((v.x*.5+.5)*cv.clientWidth)+'px';pinEl.style.top=((-v.y*.5+.5)*cv.clientHeight)+'px';
   const tx=L(r.pin.t);if(pinEl.textContent!=tx)pinEl.textContent=tx}else pinEl.style.display='none'}
 else pinEl.style.display='none';
 if(!Menu.isOpen&&!PC.isOpen&&$('cz').className!='on'){if(T-lastAct>15&&!quacked){quacked=true;Bench.duck()}}else lastAct=T}
let lastBtn='';
function ui2(){if(!s.drag&&typeof ui=='function')ui()}

/* ---------- ปุ่มใต้ภาพ ---------- */
const canUndo=()=>logv.some(e=>e.t=='part'?!!s.inst[e.k]:e.t=='cab'?!!s.cab[e.id]:e.t=='fan'?s.fn>0:e.t=='led'?s.led:false);
const looseN=()=>screws().filter(q=>(s.scr[q.k]||0)<100).length;
function buttons(){if(!s.job)return '';
 return `<span class="sep"></span><button class="fun ${easy?'on':''}" title="${L(['โหมดง่าย: มีลูกศรและคำใบ้ / โหมดจริง: ไม่มีคำใบ้','Easy: arrows & hints / Real: no hints'])}" onclick="Guide.mode()">${easy?'🎓 '+L(['โหมดง่าย','Easy']):'🎮 '+L(['โหมดจริง','Real'])}</button>`
  +(s.booted?'':`<button class="fun auto" title="${L(['ใส่ทุกชิ้น ขันสกรู เสียบสาย ให้ครบในคลิกเดียว — งานร้านจะถูกหักเงิน 15% ไม่ได้โบนัสคุณภาพ และดาวลดลง','Install everything in one click — shop jobs lose 15% pay, no quality bonus, fewer stars'])}" onclick="Guide.autoBuild()">⚡ ${L(['ประกอบให้หมด','Auto-build'])}${s.job&&s.job.mode=='shop'?' <small>(−15% 💸)</small>':''}</button>`)
  +`<button class="fun" onclick="Guide.focus()">🎯 ${L(['โฟกัสขั้นนี้','Focus'])}</button>`
  +(easy&&looseN()?`<button class="fun" onclick="Guide.screwAll()">⚡ ${L(['ขันให้ครบ','Auto-screw'])}</button>`:'')}

/* ---------- การกระทำ ---------- */
const log=(t,k)=>{logv.push(t=='cab'?{t,id:k}:{t,k});if(window.Sfx)Sfx[t=='cab'?'plug':'seat']()};
function mode(){easy=!easy;try{localStorage.setItem(KEY,easy?'1':'0')}catch(e){}sig='';lastBtn='';tone(easy?700:500,.08,'triangle');
 say(easy?['🎓 โหมดง่าย: มีลูกศรและคำใบ้','🎓 Easy mode: arrows and hints on']:['🎮 โหมดจริง: ไม่มีคำใบ้ ลองเองได้เลย','🎮 Real mode: no hints — you are on your own']);ui()}
function focus(){const r=info();setCam(r?r.focus:'all');tone(600,.05,'triangle');ui()}
function screwAll(){screws().forEach(q=>{s.scr[q.k]=100});tone(520,.1,'triangle',.08);say(['⚡ ขันสกรูครบทุกตัวแล้ว','⚡ All screws tightened']);ui()}
/* ⚡ ประกอบให้ครบในคลิกเดียว (โหมดทดสอบ: ไม่นับสถิติเวลา) */
function autoBuild(){if(!s.job)return;if(s.job.mode=='shop'&&!s.autoBuilt&&typeof toast=='function')toast('⚡ '+L(['ใช้ประกอบอัตโนมัติ: งานนี้จะถูกหักเงิน 15% และไม่ได้โบนัสคุณภาพ','Auto-build used: this job pays 15% less with no quality bonus']));s.autoBuilt=true;const q=O(),p=spec(),fail=[];
 const own=k=>{if(s.own[k]>0)return true;if(!buy(k)){fail.push(k);return false}s.own[k]=(s.own[k]||0)+1;return true};
 const put=k=>{if(own(k))place(k);screws().forEach(x=>{s.scr[x.k]=100})};
 s.panelOn=false;s.rear=false;
 const rl=RL();rl.cpu=1;if(!rl.paste)rl.paste='pea';   /* skip the CPU-triangle and paste pop-ups: they used to stop the auto-build half way */
 if(s.inst.cooler&&!s.inst.paste&&own('paste')){s.inst.paste=1;s.var.paste='paste';s.own.paste--}   /* cooler already on without paste */
 ['psu',trayKey('mobo'),trayKey('cpu'),'paste','cooler'].forEach(k=>{if(!got(k)&&!(k=='paste'&&s.inst.paste))put(k)});
 let n=0;while(ramN()<q.ram&&n++<8&&!fail.length)put(trayKey('ram'));
 if(!got('nvme'))put('nvme');if(q.gpu&&!got('gpu'))put('gpu');
 n=0;while(s.fn<p.fans&&n++<10&&!fail.length)put('fan');
 if(p.strip&&!s.led)put('led');
 RQ().forEach(id=>{if(!s.cab[id]&&s.inst[C[id].need]){s.cab[id]={neat:true};log('cab',id)}else if(s.cab[id]&&!s.cab[id].w)s.cab[id].neat=true});
 ['sfan','fp','usb3','hda'].forEach(id=>{if(!s.cab[id]&&s.inst[C[id].need]){s.cab[id]={neat:true};log('cab',id)}});   /* optional FAN / F_PNL leads: plug them too so nothing is left dangling */
 K.DESK.forEach(k=>{if(p[k]&&!s.desk[k]){if(buy(k))s.desk[k]=1;else fail.push(k)}});
 if(s.inst.psu&&s.inst.mobo)IO.all();
 screws().forEach(x=>{s.scr[x.k]=100});   /* also tighten parts the player had already placed by hand (put() only tightened after a fresh install) */
 s.sel=null;changed();setCam('all');sig='';
 const miss=['psu',trayKey('mobo'),trayKey('cpu'),'paste','cooler','nvme',...(q.gpu?['gpu']:[])].filter(k=>!got(k));if(ramN()<q.ram)miss.push('ram');
 if(fail.length||miss.length)say(['⚡ ประกอบได้บางส่วน — '+(fail.length?'เงินไม่พอซื้อบางชิ้น':'ยังขาด '+miss.map(k=>P[k]?P[k].n[0]:k).join(', ')),'⚡ Partly built — '+(fail.length?'not enough money for some parts':'still missing '+miss.map(k=>P[k]?P[k].n[1]:k).join(', '))]);
 else{say(['⚡ ประกอบครบแล้ว! กด ⏻ เปิดเครื่อง (POST) เพื่อทดสอบ','⚡ All built! Press ⏻ Power On (POST) to test']);tone(523,.1,'triangle',.07);tone(659,.1,'triangle',.07,.08);tone(784,.16,'triangle',.07,.16)}
 ui()}
function undo(){
 while(logv.length){const e=logv.pop();
  if(e.t=='part'){if(!s.inst[e.k])continue;
   if(Object.keys(P).some(x=>x!=e.k&&s.inst[x]&&P[x].need==e.k)||Object.keys(s.cab).some(id=>C[id].need==e.k||(e.k=='psu'&&C[id].req))){logv.push(e);say(['ถอดชิ้นส่วนที่ติดอยู่บนชิ้นนี้ก่อน','Remove what is mounted on it first']);bad();return}
   if(P[e.k].sc)P[e.k].sc.forEach((_,i)=>delete s.scr[e.k+i]);
   const v=s.var[e.k];if(v)s.own[v]=(s.own[v]||0)+1;delete s.inst[e.k];delete s.var[e.k];if(e.k=='cpu'){delete s.inst.paste;delete RL().cpu;delete RL().paste}if(e.k=='paste')delete RL().paste;
   changed();tone(350,.12,'triangle');say(['↶ ย้อนกลับแล้ว — ชิ้นส่วนกลับไปอยู่ในถาด','↶ Undone — the part is back in the tray']);ui();return}
  if(e.t=='cab'){if(!s.cab[e.id])continue;delete s.cab[e.id];changed();tone(300,.1);say(['↶ ถอดสายออกแล้ว','↶ Cable unplugged']);ui();return}
  if(e.t=='fan'){if(!s.fn)continue;s.fn--;s.own.fan=(s.own.fan||0)+1;changed();tone(350,.12,'triangle');say(['↶ ถอดพัดลมแล้ว','↶ Fan removed']);ui();return}
  if(e.t=='led'){if(!s.led)continue;s.led=false;s.own.led=(s.own.led||0)+1;changed();tone(350,.12,'triangle');say(['↶ ถอดไฟ LED แล้ว','↶ LED strip removed']);ui();return}}
 say(['ไม่มีอะไรให้ย้อนกลับ','Nothing to undo']);tone(200,.1)}
function shake(){if(!easy)return;shk=.45;stepEl.classList.add('shk');$('tray').classList.add('bad')}
const touch=()=>{lastAct=s.t||0;quacked=false};
['pointerdown','keydown','wheel'].forEach(ev=>addEventListener(ev,touch,{passive:true}));
const nextKey=()=>{if(!easy||!s.job)return null;const r=frame.r||info();return r&&r.key};
return{info,get step(){const r=info();return r&&r.i>=0?groups()[r.i][0]:null},pname,autoBuild,chips,setCat(i){cat=i;tone(620,.04,'triangle');ui()},end,nextKey,sort,hdr,lock,canUndo,frame,buttons,mode,focus,screwAll,undo,log,shake,get easy(){return easy}}})();
