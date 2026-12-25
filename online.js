/* online.js — ฐานข้อมูลออนไลน์ของเกม (ใช้ฐานข้อมูลที่ติดมากับลิงก์ claude.ai)
   1) อันดับผู้เล่น (scores)   2) แบบประเมินความพึงพอใจ (survey)
   3) ตารางชิ้นส่วน (parts) — เจ้าของแก้ราคา/เพิ่มชิ้นได้   4) เซฟเกมข้ามเครื่อง (data/users/<id>/game)
   ถ้าเปิดไฟล์ในเครื่องหรือไม่ได้เข้าสู่ระบบ จะทำงานแบบออฟไลน์ (แบบประเมินเก็บในเครื่องนี้ ดาวน์โหลด CSV ได้) */
const Online=(()=>{
let fb=false,db=null,usr=null,dl=null,uid=null,state='wait',admin=false,readOnly=false;
let tab='board',by='best',board=[],boardOn=false,parts={},pcat='cpu',cloud=null,lastSync=0,upT=null,sum=null,sumMsg='';
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let nick=LS.get('pcsim2_nick')||'';
const isOn=()=>state=='on'&&!!uid;

/* ---------- เริ่มต้น ---------- */
async function init(){
 const t=setTimeout(()=>{if(state=='wait'){state='off';redraw()}},10000);
 try{if(window.claude&&typeof window.claude.use=='function')[db,usr,dl]=await Promise.all(['db','user','downloads'].map(n=>window.claude.use(n).catch(()=>null)))}catch(e){}
 if(!db&&window.Cloud&&Cloud.ready){clearTimeout(t);try{const c=await Cloud.start();if(c){[db,usr]=c;fb=true}}catch(e){}}
 clearTimeout(t);
 if(!db){state='off';redraw();return}
 try{uid=usr?await usr.id():null;admin=usr?!!(await usr.canEdit()):false;const w=usr?await usr.can('data.write'):null;if(w===false)readOnly=true}catch(e){}
 state='on';
 db.collection('parts').onSnapshot(sn=>{parts={};sn.docs.forEach(d=>{const v=d.data();if(v)parts[d.id]=Object.assign({},v,{id:d.id})});K.apply(Object.values(parts));if(tab=='parts')redraw()},()=>{});
 checkCloud();redraw();if(typeof Menu!='undefined')Menu.refresh()}
const why=e=>e&&e.code=='invalid_argument'?L(['บัญชีนี้มีสิทธิ์ดูอย่างเดียว — ขอสิทธิ์ “Contributor” จากเจ้าของลิงก์','This account is view-only — ask the owner for Contributor access']):e&&e.code=='quota_exceeded'?L(['พื้นที่ฐานข้อมูลเต็ม','Database is full']):L(['เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง','Could not connect, try again']);

/* ---------- 4) เซฟข้ามเครื่อง ---------- */
const gameRef=()=>isOn()?db.doc('data/users/'+uid+'/game'):null;
function saved(){LS.set('pcsim2_saveAt',String(Date.now()));if(!isOn()||readOnly)return;clearTimeout(upT);upT=setTimeout(()=>upload(true),8000)}
async function upload(quiet){const r=gameRef(),j=store.get(SAVE);if(!r||!j){if(!quiet)toast(L(['ยังไม่มีเซฟให้บันทึก','No save yet']));return}
 try{await r.set({save:j,at:Date.now(),best:+(LS.get('pcsim2_best')||0)});lastSync=Date.now();cloud={save:j,at:lastSync};if(!quiet)toast('☁ '+L(['บันทึกขึ้นคลาวด์แล้ว','Saved to cloud']))}
 catch(e){if(e&&e.code=='invalid_argument')readOnly=true;if(!quiet)toast('☁ '+why(e))}
 if(tab=='acct')redraw()}
let pending=null;
async function checkCloud(){const r=gameRef();if(!r)return;try{const d=await r.get();cloud=d.exists?d.data():null}catch(e){return}
 const at=+(LS.get('pcsim2_saveAt')||0);
 if(cloud&&typeof cloud.save=='string'&&cloud.at>at+2000&&cloud.save!==store.get(SAVE)){try{pending=JSON.parse(cloud.save)}catch(e){pending=null}if(typeof Menu!='undefined')Menu.refresh()}
 if(tab=='acct')redraw()}
async function download(){if(s.job){toast(L(['ส่งมอบหรือยกเลิกงานที่ทำอยู่ก่อน','Finish or cancel the current job first']));return}
 const r=gameRef();if(!r)return;try{const d=await r.get();cloud=d.exists?d.data():null}catch(e){toast(why(e));return}
 if(!cloud||typeof cloud.save!='string'){toast(L(['ยังไม่มีเซฟบนคลาวด์','No cloud save yet']));return}
 useSave(cloud)}
function useSave(cloud){try{JSON.parse(cloud.save)}catch(e){toast(L(['เซฟบนคลาวด์เสียหาย','Cloud save is damaged']));return false}
 if(window.Room)Room.leave();   /* puts this player's own money back and saves, so before the new save is written */
 store.set(SAVE,cloud.save);if(cloud.best>0)LS.set('pcsim2_best',String(cloud.best));LS.set('pcsim2_saveAt',String(cloud.at||Date.now()));
 pending=null;load();s.started=true;save();ui();if(typeof Menu!='undefined')Menu.refresh();toast('⬇ '+L(['โหลดเซฟจากคลาวด์แล้ว','Loaded your cloud save']));redraw();return true}
/* Firebase gives every device its own ID, so a save changes device with a one-time code, good for 24 hours */
let moveCode='';
async function moveOut(){const j=store.get(SAVE);if(!j){toast(L(['ยังไม่มีเซฟให้ย้าย','No save to move yet']));return}
 const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',c=[...crypto.getRandomValues(new Uint32Array(10))].map(n=>A[n%A.length]).join('');
 try{await Cloud.rest('moves/'+c,{method:'PUT',body:JSON.stringify({save:j,at:Date.now(),best:+(LS.get('pcsim2_best')||0),t:{'.sv':'timestamp'}})});moveCode=c;redraw()}catch(e){toast(why(e))}}
async function moveIn(){const c=String($('mvc').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!=10){toast(L(['รหัสมี 10 ตัว','The code has 10 characters']));return}
 if(s.job){toast(L(['ส่งมอบหรือยกเลิกงานที่ทำอยู่ก่อน','Finish or cancel the current job first']));return}
 let v=null;try{v=await Cloud.rest('moves/'+c)}catch(e){if(e.code!='denied'){toast(why(e));return}}
 if(!v||typeof v.save!='string'){toast(L(['ไม่พบรหัสนี้ หรือหมดอายุแล้ว','Code not found or expired']));return}
 if(useSave(v))Cloud.rest('moves/'+c,{method:'DELETE'}).catch(()=>{})}
const moveBox=()=>`<div class="nickbox"><b>📲 ${L(['ย้ายเซฟไปเครื่องอื่น','Move your save to another device'])}</b>${moveCode?`<span>${L(['พิมพ์รหัสนี้ในอีกเครื่อง ภายใน 24 ชั่วโมง ใช้ได้ครั้งเดียว','Type this on the other device within 24 hours. It works once'])}: <code style="user-select:all;font-size:20px">${esc(moveCode)}</code></span>`:`<button onclick="Online.moveOut()">${L(['ขอรหัสย้ายเครื่อง','Get a code'])}</button>`}<label>${L(['มีรหัสจากเครื่องเดิมแล้ว (จะเขียนทับเซฟในเครื่องนี้)','I have a code (replaces the save on this device)'])}<input id="mvc" maxlength="12" autocomplete="off" autocapitalize="characters"></label><button onclick="Online.moveIn()">⬇ ${L(['โหลดด้วยรหัส','Load with the code'])}</button></div>`;
function menuNote(){if(!pending)return '';return `<div class="cloudnote">☁ ${L(['พบเซฟบนคลาวด์ที่ใหม่กว่า','A newer cloud save was found'])} (${baht(+pending.money||0)} · ${L(['งาน','jobs'])} ${+pending.jobs||0}) <button onclick="Online.download()">⬇ ${L(['โหลด','Load'])}</button> <button onclick="Online.dismiss()">✕</button></div>`}

/* ---------- 1) อันดับผู้เล่น ---------- */
const nkey=n=>n.trim().toLowerCase().replace(/[.$#\[\]\/\s]+/g,'_').slice(0,24)||'player';
function setNick(v){nick=String(v||'').replace(/[<>&"'`]/g,'').trim().slice(0,20);LS.set('pcsim2_nick',nick)}
async function score(manual){
 if(!isOn()||readOnly){if(manual)toast(isOn()?why({code:'invalid_argument'}):L(['ตอนนี้ออฟไลน์อยู่ ส่งคะแนนไม่ได้','Offline: scores cannot be sent']));return}
 if(!nick){if(manual)toast(L(['ตั้งชื่อเล่นก่อนส่งคะแนน','Set a nickname first']));return}
 const ref=db.doc('scores/'+uid),best=+(LS.get('pcsim2_best')||0);
 try{const d=await ref.get(),v=d.exists?d.data():{},pl=Object.assign({},v&&v.players||{}),k=nkey(nick),o=pl[k]||{};
  pl[k]={nick,money:Math.max(+o.money||0,myMoney()|0),rep:Math.max(+o.rep||0,s.rep|0),jobs:Math.max(+o.jobs||0,s.jobs|0),
   best:best>0&&(!(o.best>0)||best<o.best)?Math.round(best*10)/10:(+o.best||0),at:Date.now()};
  await ref.set({players:pl});if(manual)toast('🏆 '+L(['ส่งคะแนนแล้ว','Score sent']))}
 catch(e){if(e&&e.code=='invalid_argument')readOnly=true;if(manual)toast(why(e))}}
function watchBoard(){if(boardOn||!isOn())return;boardOn=true;
 db.collection('scores').onSnapshot(sn=>{board=[];sn.docs.forEach(d=>{const v=d.data(),pl=v&&v.players;if(pl&&typeof pl=='object')Object.keys(pl).forEach(k=>{const p=pl[k];if(p&&typeof p=='object')board.push({me:d.id==uid,nick:String(p.nick||'?').slice(0,20),money:+p.money||0,rep:+p.rep||0,jobs:+p.jobs||0,best:+p.best||0})})});if(tab=='board')redraw()},e=>{boardOn=false;sumMsg=why(e);if(tab=='board')redraw()})}
const fmtT=t=>{t=+t||0;const m=Math.floor(t/60),x=Math.floor(t%60);return m+':'+String(x).padStart(2,'0')};
function boardHtml(){
 const B=[['best','⏱',['ประกอบเร็วสุด','Fastest build']],['money','💰',['เงินมากสุด','Most money']],['rep','⭐',['ดาวมากสุด','Most stars']],['jobs','📦',['งานมากสุด','Most jobs']]];
 let rows=board.filter(r=>by!='best'||r.best>0).sort((a,b)=>by=='best'?a.best-b.best:b[by]-a[by]).slice(0,20);
 const val=r=>by=='best'?fmtT(r.best):by=='money'?baht(r.money):by=='rep'?'⭐ '+r.rep:r.jobs+' '+L(['งาน','jobs']);
 return `<div class="chips">${B.map(([k,e,n])=>`<button class="${by==k?'on':''}" onclick="Online.by('${k}')">${e} ${L(n)}</button>`).join('')}</div>`
  +(state=='wait'?`<p class="mu">${L(['กำลังเชื่อมต่อ…','Connecting…'])}</p>`:!isOn()?offNote():rows.length?`<ol class="lb">${rows.map((r,i)=>`<li class="${r.me&&nkey(r.nick)==nkey(nick)?'me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="nk">${esc(r.nick)}</span><b>${esc(val(r))}</b></li>`).join('')}</ol>`:`<p class="mu">${L(['ยังไม่มีคะแนน — ส่งมอบงานสักงานแล้วคะแนนจะขึ้นเอง','No scores yet — deliver a job and yours will appear'])}</p>`)
  +nickBox()}
const nickBox=()=>`<div class="nickbox"><label>👤 ${L(['ชื่อเล่นในตารางอันดับ','Leaderboard nickname'])}<input id="nick" maxlength="20" value="${esc(nick)}" placeholder="${L(['เช่น ต้นกล้า','e.g. Alex'])}" onchange="Online.setNick(this.value)"></label><button class="go" onclick="Online.setNick($('nick').value);Online.score(true)">🏆 ${L(['ส่งคะแนนตอนนี้','Send my score'])}</button><small class="mu">${L(['คะแนนจะส่งเองทุกครั้งที่ส่งมอบงาน ถ้าใช้เครื่องเดียวกันหลายคน ให้เปลี่ยนชื่อเล่นก่อนเล่น','Scores are sent after every delivery. Sharing one computer? Change the nickname before you play.'])}</small></div>`;
const offNote=()=>`<p class="mu">📴 ${L(['ตอนนี้ทำงานแบบออฟไลน์ (ยังไม่ได้ตั้งค่า Firebase หรือเลือกไม่เก็บข้อมูล)','Running offline (Firebase is not set up, or you chose not to share data).'])}</p>`;

/* ---------- 2) แบบประเมินความพึงพอใจ ---------- */
const Q=[
 ['ด้านการใช้งาน',['เกมเล่นง่าย เข้าใจวิธีเล่นได้เร็ว','ปุ่มและเมนูใช้งานสะดวก','ระบบช่วยเหลือ (แถบขั้นตอน ลูกศร คำใบ้) ช่วยให้เล่นได้ง่ายขึ้น']],
 ['ด้านภาพและเสียง',['ภาพกราฟิก 3 มิติสวยงาม','เสียงและเพลงประกอบเหมาะสม']],
 ['ด้านเนื้อหาและความรู้',['ช่วยให้รู้จักชิ้นส่วนฮาร์ดแวร์คอมพิวเตอร์มากขึ้น','ช่วยให้เข้าใจขั้นตอนการประกอบคอมพิวเตอร์','ช่วยให้เข้าใจความเข้ากันได้ของอุปกรณ์และการจัดสเปคตามงบประมาณ']],
 ['ด้านความพึงพอใจโดยรวม',['เกมสนุกและน่าสนใจ','อยากแนะนำเกมนี้ให้ผู้อื่น','ความพึงพอใจโดยรวมต่อเกม']]];
const QS=Q.flatMap(g=>g[1]),AGE=['ต่ำกว่า 13 ปี','13–18 ปี','19–25 ปี','26–40 ปี','มากกว่า 40 ปี'],SEX=['ชาย','หญิง','ไม่ระบุ'];
const LV=['น้อยที่สุด','น้อย','ปานกลาง','มาก','มากที่สุด'];
function surveyHtml(){let n=0;
 return `<p class="mu">${L(['โปรดเลือกระดับความพึงพอใจ 5 = มากที่สุด · 4 = มาก · 3 = ปานกลาง · 2 = น้อย · 1 = น้อยที่สุด','Rate each item: 5 = very high … 1 = very low'])}</p>
 <div class="sq"><b>${L(['ช่วงอายุ','Age'])}</b><div class="pills">${AGE.map((a,i)=>`<label><input type="radio" name="sv_age" value="${i}"><span>${a}</span></label>`).join('')}</div></div>
 <div class="sq"><b>${L(['เพศ','Gender'])}</b><div class="pills">${SEX.map((a,i)=>`<label><input type="radio" name="sv_sex" value="${i}"><span>${a}</span></label>`).join('')}</div></div>
 ${Q.map(g=>`<h4>${g[0]}</h4>`+g[1].map(q=>{const i=n++;return `<div class="sq"><span>${i+1}. ${q}</span><div class="pills lk">${[5,4,3,2,1].map(v=>`<label title="${LV[v-1]}"><input type="radio" name="sv_${i}" value="${v}"><span>${v}</span></label>`).join('')}</div></div>`}).join('')).join('')}
 <div class="sq"><b>${L(['ข้อเสนอแนะเพิ่มเติม (ถ้ามี)','Comments (optional)'])}</b><textarea id="sv_c" maxlength="300" rows="2"></textarea></div>
 <div class="row2"><button class="go" onclick="Online.submit()">📨 ${L(['ส่งแบบประเมิน','Submit'])}</button></div><div id="sv_msg" class="mu"></div>
 ${isOn()&&!readOnly?'':`<p class="mu">💾 ${L(['ตอนนี้คำตอบจะเก็บไว้ในเครื่องนี้ ผู้จัดทำดาวน์โหลดเป็น CSV ได้ในหน้า “สรุปผล”','Answers are kept on this device; download them as CSV under “Results”.'])}</p>`}
 <button class="mback sm" onclick="Online.tab('result')">📊 ${L(['สรุปผลแบบประเมิน','Survey results'])}</button>`}
const localSv=()=>{try{return JSON.parse(LS.get('pcsim2_survey')||'[]')}catch(e){return []}};
async function submit(){
 const val=n=>{const e=document.querySelector(`input[name="${n}"]:checked`);return e?+e.value:null};
 const a=QS.map((_,i)=>val('sv_'+i)),age=val('sv_age'),sex=val('sv_sex'),msg=$('sv_msg');
 const miss=a.map((v,i)=>v==null?i+1:0).filter(x=>x);
 if(age==null||sex==null||miss.length){msg.textContent='⚠ '+L(['ยังตอบไม่ครบ: ','Not complete: '])+[age==null?L(['อายุ','age']):'',sex==null?L(['เพศ','gender']):'',miss.length?L(['ข้อ ','items '])+miss.join(', '):''].filter(x=>x).join(' · ');tone(200,.1);return}
 const rec={at:Date.now(),age,sex,a,c:String($('sv_c').value||'').replace(/[<>]/g,'').slice(0,300)};
 msg.textContent=L(['กำลังส่ง…','Sending…']);let cloudOk=false;
 if(isOn()&&!readOnly){try{const ref=db.doc('survey/'+uid),d=await ref.get(),list=(d.exists&&Array.isArray(d.data().list))?d.data().list:[];list.push(rec);await ref.set({list});cloudOk=true}catch(e){if(e&&e.code=='invalid_argument')readOnly=true}}
 if(!cloudOk){const l=localSv();l.push(rec);LS.set('pcsim2_survey',JSON.stringify(l))}
 document.querySelectorAll('#onl input[type=radio]').forEach(x=>x.checked=false);$('sv_c').value='';
 $('onl').scrollTop=0;msg.textContent='✅ '+L(['ส่งแล้ว ขอบคุณครับ! คนถัดไปทำต่อได้เลย','Thank you! The next person can fill it in now'])+(cloudOk?'':' ('+L(['เก็บในเครื่องนี้','saved on this device'])+')');
 tone(523,.12,'triangle',.07);tone(784,.18,'triangle',.07,.1);if(typeof Bench!='undefined'&&Bench.confetti)try{Bench.confetti()}catch(e){}}

/* สรุปผล: ค่าเฉลี่ย ส่วนเบี่ยงเบนมาตรฐาน และระดับ (เกณฑ์ 4.51–5.00 มากที่สุด …) */
const level=m=>m>=4.51?'มากที่สุด':m>=3.51?'มาก':m>=2.51?'ปานกลาง':m>=1.51?'น้อย':'น้อยที่สุด';
const stat=a=>{const n=a.length;if(!n)return{n,m:0,sd:0};const m=a.reduce((x,y)=>x+y,0)/n;const sd=n>1?Math.sqrt(a.reduce((x,y)=>x+(y-m)*(y-m),0)/(n-1)):0;return{n,m,sd}};
async function loadResults(){sumMsg=L(['กำลังโหลด…','Loading…']);redraw();
 let recs=localSv().map(r=>Object.assign({src:'local'},r)),err='';
 if(isOn()){try{const sn=fb&&!admin?{docs:[await db.doc('survey/'+uid).get()]}:await db.collection('survey').get();   /* Firebase shows everybody's answers to admins only */sn.docs.forEach(d=>{const v=d.data();if(v&&Array.isArray(v.list))v.list.forEach(r=>recs.push(Object.assign({src:'cloud'},r)))})}catch(e){err=why(e)}}
 recs=recs.filter(r=>r&&Array.isArray(r.a)&&r.a.length==QS.length&&r.a.every(v=>v>=1&&v<=5));
 sum={recs};sumMsg=err||(isOn()&&!admin?L(['คุณเห็นเฉพาะคำตอบของบัญชีคุณ เจ้าของลิงก์จะเห็นของทุกคน','You see only your own answers; the link owner sees everyone’s']):'');redraw()}
function resultHtml(){
 if(!sum)return `<p class="mu">${L(['กดปุ่มด้านล่างเพื่อรวมคำตอบทั้งหมด','Press the button to gather all answers'])}</p><button class="go" onclick="Online.loadResults()">📊 ${L(['โหลดผลล่าสุด','Load results'])}</button>${sumMsg?`<p class="mu">${esc(sumMsg)}</p>`:''}`;
 const R=sum.recs,n=R.length;let i=0;
 if(!n)return `<p>${L(['ยังไม่มีผู้ตอบแบบประเมิน','No answers yet'])}</p><button onclick="Online.loadResults()">🔄 ${L(['โหลดใหม่','Reload'])}</button>${sumMsg?`<p class="mu">${esc(sumMsg)}</p>`:''}`;
 const cnt=(k,arr)=>arr.map((x,j)=>`${x} ${R.filter(r=>r[k]==j).length} ${L(['คน',''])}`).join(' · ');
 const all=[];let body='';
 Q.forEach(g=>{const gv=[];let rows='';g[1].forEach(q=>{const v=R.map(r=>+r.a[i]),st=stat(v);gv.push(...v);all.push(...v);rows+=`<tr><td>${i+1}</td><td>${q}</td><td>${st.m.toFixed(2)}</td><td>${st.sd.toFixed(2)}</td><td>${level(st.m)}</td></tr>`;i++});
  const gs=stat(gv);body+=`<tr class="gh"><td colspan="2">${g[0]}</td><td>${gs.m.toFixed(2)}</td><td>${gs.sd.toFixed(2)}</td><td>${level(gs.m)}</td></tr>`+rows});
 const t=stat(all);
 const cm=R.filter(r=>r.c).slice(-8).map(r=>`<li>${esc(r.c)}</li>`).join('');
 return `<p><b>${L(['จำนวนผู้ตอบ','Respondents'])}: ${n} ${L(['คน',''])}</b><br><small class="mu">${L(['อายุ','Age'])}: ${cnt('age',AGE)}<br>${L(['เพศ','Gender'])}: ${cnt('sex',SEX)}</small></p>
 <div class="tw"><table class="svt"><tr><th>${L(['ข้อ','#'])}</th><th>${L(['รายการประเมิน','Item'])}</th><th>x̄</th><th>S.D.</th><th>${L(['ระดับ','Level'])}</th></tr>${body}<tr class="gh tot"><td colspan="2">${L(['รวมทุกด้าน','Overall'])}</td><td>${t.m.toFixed(2)}</td><td>${t.sd.toFixed(2)}</td><td>${level(t.m)}</td></tr></table></div>
 <small class="mu">${L(['เกณฑ์: 4.51–5.00 มากที่สุด · 3.51–4.50 มาก · 2.51–3.50 ปานกลาง · 1.51–2.50 น้อย · 1.00–1.50 น้อยที่สุด','Scale: 4.51–5.00 very high … 1.00–1.50 very low'])}</small>
 ${cm?`<p><b>${L(['ข้อเสนอแนะล่าสุด','Latest comments'])}</b></p><ul class="cm">${cm}</ul>`:''}
 <div class="row2"><button class="go" onclick="Online.csv('summary')">⬇ ${L(['ตารางสรุป (CSV)','Summary CSV'])}</button><button onclick="Online.csv('raw')">⬇ ${L(['คำตอบทั้งหมด (CSV)','All answers CSV'])}</button><button onclick="Online.loadResults()">🔄</button></div>
 ${sumMsg?`<p class="mu">${esc(sumMsg)}</p>`:''}<button class="mback sm" onclick="Online.tab('survey')">📝 ${L(['กลับไปหน้าแบบประเมิน','Back to survey'])}</button>`}
const cq=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
async function csv(kind){if(!sum)return;const R=sum.recs;let rows;
 if(kind=='raw')rows=[['ลำดับ','วันเวลา','ช่วงอายุ','เพศ',...QS.map((_,i)=>'ข้อ'+(i+1)),'ข้อเสนอแนะ','ที่มา'],...R.map((r,j)=>[j+1,new Date(r.at).toLocaleString('th-TH'),AGE[r.age]||'',SEX[r.sex]||'',...r.a,r.c||'',r.src])];
 else{let i=0;const all=[];rows=[['ข้อ','รายการประเมิน','ค่าเฉลี่ย','S.D.','ระดับความพึงพอใจ']];
  Q.forEach(g=>{const gv=[],sub=[];g[1].forEach(q=>{const v=R.map(r=>+r.a[i]),st=stat(v);gv.push(...v);all.push(...v);sub.push([i+1,q,st.m.toFixed(2),st.sd.toFixed(2),level(st.m)]);i++});const gs=stat(gv);rows.push(['',g[0],gs.m.toFixed(2),gs.sd.toFixed(2),level(gs.m)],...sub)});
  const t=stat(all);rows.push(['','รวมทุกด้าน',t.m.toFixed(2),t.sd.toFixed(2),level(t.m)],[],['จำนวนผู้ตอบ',R.length])}
 const text='﻿'+rows.map(r=>r.map(cq).join(',')).join('\r\n'),filename=kind=='raw'?'survey-answers.csv':'survey-summary.csv';
 if(dl){try{await dl.save({filename,data:new Blob([text],{type:'text/csv'})});return}catch(e){if(e&&e.code=='not_granted'){toast(L(['ยกเลิกการดาวน์โหลด','Download cancelled']));return}}}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}catch(e){toast(L(['ดาวน์โหลดไม่ได้','Download failed']))}}

/* ---------- 3) ตารางชิ้นส่วน (เจ้าของ/ผู้แก้ไขเท่านั้นที่แก้ได้) ---------- */
const CATN={cpu:'CPU',mb:'เมนบอร์ด',ram:'แรม',gpu:'การ์ดจอ',ssd:'SSD',psu:'PSU',cooler:'ชุดระบายความร้อน',case:'เคส',fan:'พัดลม',mon:'จอ',kb:'คีย์บอร์ด',mouse:'เมาส์',spk:'ลำโพง',hs:'หูฟัง',misc:'อื่นๆ'};
const FN={br:'ยี่ห้อ',nm:'ชื่อรุ่น',n:'ชื่อรุ่น',p:'ราคา (บาท)',sk:'ซ็อกเก็ต',perf:'ความแรง',tdp:'ความร้อน (W)',igpu:'กราฟิกในตัว (0/1)',type:'ชนิดแรม (D4/D5)',slots:'จำนวนช่อง',gb:'ความจุ (GB)',rgb:'ไฟ RGB (0/1)',w:'กำลังไฟ (W)',pcie:'PCIe',cap:'ระบายได้ (W)',kind:'ชนิด',tray:'ถาด',wall:'ผนัง',tint:'สี',op:'ทึบแสง',hz:'รีเฟรช (Hz)'};
const allOf=cat=>{const L_=K.lists[cat].slice();Object.keys(K.hidden).forEach(id=>{const o=K.byId[id];if(o&&o.cat==cat)L_.push(o)});return L_};
function partsHtml(){
 const can=isOn()&&admin;
 const cats=Object.keys(K.schema);const list=allOf(pcat);
 const nm=o=>{const v=o.nm||o.n;return Array.isArray(v)?v[0]:v};
 return `<p class="mu">${can?L(['แก้ราคา/ชื่อ แล้วกด 💾 · ชิ้นที่แก้จะใช้กับลูกค้าคนถัดไป · ทุกคนที่เล่นผ่านลิงก์จะเห็นราคาใหม่','Edit then press 💾 · changes apply to the next customers for everyone']):isOn()?L(['ดูได้อย่างเดียว — เฉพาะเจ้าของลิงก์ (หรือผู้แก้ไข) ที่แก้ตารางนี้ได้','Read-only — only the link owner or editors can edit']):L(['ออฟไลน์: แสดงตารางจากในเกม (แก้ไม่ได้)','Offline: showing the built-in table (read-only)'])}</p>
 <label>${L(['หมวด','Category'])} <select onchange="Online.pcat(this.value)">${cats.map(c=>`<option value="${c}" ${c==pcat?'selected':''}>${CATN[c]||c} (${allOf(c).length})</option>`).join('')}</select></label>
 <div class="tw"><table class="pt"><tr><th>ID</th><th>${L(['ยี่ห้อ','Brand'])}</th><th>${L(['ชื่อรุ่น','Model'])}</th><th>${L(['ราคา','Price'])}</th><th>${L(['ใช้','On'])}</th>${can?'<th></th>':''}</tr>
 ${list.map(o=>{const d=parts[o.id],off=!!K.hidden[o.id],tag=K.isNew(o.id)?' 🆕':d?' ✏️':'';return `<tr class="${off?'off':''}"><td>${esc(o.id)}${tag}</td><td>${esc(o.br||'')}</td>
  <td>${can?`<input id="pn_${esc(o.id)}" value="${esc(nm(o))}" maxlength="60">`:esc(nm(o))}</td>
  <td>${can?`<input id="pp_${esc(o.id)}" type="number" min="1" step="50" value="${+o.p}">`:baht(o.p)}</td>
  <td>${can?`<input id="po_${esc(o.id)}" type="checkbox" ${off?'':'checked'}>`:off?'—':'✓'}</td>
  ${can?`<td class="nw"><button title="save" onclick="Online.savePart('${esc(o.id)}')">💾</button>${d?`<button title="reset" onclick="Online.resetPart('${esc(o.id)}')">↺</button>`:''}</td>`:''}</tr>`}).join('')}</table></div>
 ${can?newForm():''}`}
function newForm(){const keys=K.schema[pcat].filter(k=>k!='id'),ex=K.lists[pcat][0]||{};
 return `<details class="np"><summary>➕ ${L(['เพิ่มชิ้นส่วนใหม่ในหมวดนี้','Add a new part here'])}</summary><div class="npg">${keys.map(k=>{const v=ex[k],num=typeof v=='number';return `<label>${FN[k]||k}<input id="nf_${k}" ${num?'type="number"':''} value="${esc(Array.isArray(v)?v[0]:v==null?'':v)}"></label>`}).join('')}</div><button class="go" onclick="Online.addPart()">➕ ${L(['เพิ่ม','Add'])}</button></details>`}
async function writePart(id,data){try{await db.doc('parts/'+id).set(data);toast('💾 '+L(['บันทึกลงฐานข้อมูลแล้ว','Saved to the database']));return true}catch(e){toast(why(e));return false}}
async function savePart(id){const o=K.byId[id];if(!o||!admin)return;const p=+$('pp_'+id).value,name=String($('pn_'+id).value||'').replace(/[<>&"'`]/g,'').trim().slice(0,60),on=$('po_'+id).checked;
 if(!(p>0)||!name){toast(L(['ราคาและชื่อต้องไม่ว่าง','Price and name are required']));return}
 if(!on&&K.lists[o.cat].length<=1){toast(L(['ต้องเหลืออย่างน้อย 1 ชิ้นในหมวด','Keep at least one part in the category']));return}
 const nk=o.n!==undefined&&o.nm===undefined?'n':'nm',prev=parts[id]||{};
 const data=K.isNew(id)?Object.assign({},prev,{id,cat:o.cat,p,[nk]:name,off:!on}):Object.assign({},prev,{id,cat:o.cat,p,[nk]:name,off:!on});
 await writePart(id,data)}
async function resetPart(id){const o=K.byId[id];if(!o||!admin)return;
 if(K.isNew(id)){await writePart(id,Object.assign({},parts[id],{off:true}));return}
 try{await db.doc('parts/'+id).delete();const og=K.orig(id);if(og){Object.keys(og).forEach(k=>{if(k!='name')o[k]=og[k]});if(K.hidden[id]){K.lists[o.cat].push(o);delete K.hidden[id]}}toast('↺ '+L(['คืนค่าเดิมแล้ว','Restored']));redraw()}catch(e){toast(why(e))}}
async function addPart(){if(!admin)return;const keys=K.schema[pcat].filter(k=>k!='id'),ex=K.lists[pcat][0]||{},d={cat:pcat};
 for(const k of keys){const raw=$('nf_'+k).value;d[k]=typeof ex[k]=='number'?+raw:String(raw).replace(/[<>&"'`]/g,'').trim().slice(0,60)}
 if(!(d.p>0)||!(d.nm||d.n)){toast(L(['ใส่ชื่อรุ่นและราคา','Enter a model name and price']));return}
 const id=pcat+'_'+Date.now().toString(36);d.id=id;if(await writePart(id,d))redraw()}

/* ---------- บัญชี ---------- */
function acctHtml(){
 if(state=='wait')return `<p class="mu">${L(['กำลังเชื่อมต่อ…','Connecting…'])}</p>`;
 if(!isOn())return offNote()+`<p class="mu">${L(['เซฟยังเก็บในเบราว์เซอร์นี้ตามปกติ','Your save is still kept in this browser'])}</p>`;
 const c=cloud&&typeof cloud.save=='string'?(()=>{try{return JSON.parse(cloud.save)}catch(e){return null}})():null;
 return `<p>✅ ${fb?L(['เชื่อมต่อฐานข้อมูลของเกมแล้ว เซฟและคะแนนจะเก็บให้อัตโนมัติ','Connected. Your save and scores are kept automatically'])+`<br><small>${L(['รหัสเครื่อง','Device ID'])}: <code style="user-select:all">${esc(uid)}</code></small>`:L(['เชื่อมต่อบัญชี claude.ai แล้ว — เซฟเกมจะขึ้นคลาวด์เองทุกครั้งที่เกมบันทึก แล้วเปิดต่อจากเครื่องอื่นได้','Connected to your claude.ai account — your game uploads automatically and continues on any device'])}${admin?' · 👑 '+L(['ผู้ดูแล','admin']):''}</p>
 ${readOnly?`<p class="warnb">⚠ ${why({code:'invalid_argument'})}</p>`:''}
 <div class="kv"><span>${L(['เซฟในเครื่องนี้','This device'])}</span><b>${baht(s.money)} · ⭐${s.rep} · ${s.jobs} ${L(['งาน','jobs'])}</b>
 <span>${L(['เซฟบนคลาวด์','Cloud'])}</span><b>${c?baht(+c.money||0)+' · ⭐'+(+c.rep||0)+' · '+(+c.jobs||0)+' '+L(['งาน','jobs'])+'<br><small>'+new Date(cloud.at).toLocaleString(s.lang=='th'?'th-TH':'en-GB')+'</small>':L(['ยังไม่มี','none yet'])}</b></div>
 <div class="row2"><button class="go" onclick="Online.upload()">☁ ${L(['บันทึกขึ้นคลาวด์','Upload now'])}</button><button onclick="Online.download()">⬇ ${L(['โหลดจากคลาวด์','Load from cloud'])}</button></div>
 <small class="mu">${L(['เซฟบนคลาวด์เป็นของบัญชีคุณคนเดียว คนอื่นมองไม่เห็น · การโหลดจะเขียนทับเซฟในเครื่องนี้','The cloud save is private to your account · loading replaces this device’s save'])}</small>`+(fb?moveBox():'')+nickBox()}

/* ---------- หน้าเมนู ---------- */
function body(){if(tab=='board'){watchBoard();return boardHtml()}if(tab=='survey')return surveyHtml();if(tab=='result')return resultHtml();if(tab=='parts')return partsHtml();return acctHtml()}
function page(){const t=(k,n)=>`<button class="${tab==k||tab=='result'&&k=='survey'?'on':''}" onclick="Online.tab('${k}')">${n}</button>`;
 return `<h2>🌐 ${L(['ออนไลน์','Online'])} <small class="st ${state}">${state=='on'?'● '+L(['เชื่อมต่อแล้ว','online']):state=='wait'?'…':'○ '+L(['ออฟไลน์','offline'])}</small></h2>
 <div class="tabs3">${t('board','🏆 '+L(['อันดับ','Ranks']))}${t('survey','📝 '+L(['ประเมิน','Survey']))}${t('acct','☁ '+L(['บัญชี','Account']))}${t('parts','🗄 '+L(['ชิ้นส่วน','Parts']))}</div>
 <div class="spane" id="onl">${body()}</div><button class="mback" onclick="Menu.back()">⬅ ${L(['กลับ','Back'])}</button>`}
function redraw(){const e=document.getElementById('onl');if(!e||tab=='survey')return;const y=e.scrollTop;e.innerHTML=body();e.scrollTop=y;
 const h=e.parentNode&&e.parentNode.querySelector('h2 .st');if(h){h.className='st '+state;h.textContent=state=='on'?'● '+L(['เชื่อมต่อแล้ว','online']):state=='wait'?'…':'○ '+L(['ออฟไลน์','offline'])}}
init();
return{page,moveOut,moveIn,menuNote,saved,score,upload,download,submit,loadResults,csv,savePart,resetPart,addPart,setNick,
 dismiss(){pending=null;Menu.refresh()},
 tab(t){tab=t;if(typeof Menu!='undefined')Menu.refresh()},by(k){by=k;redraw()},pcat(c){pcat=c;redraw()},
 get state(){return state},get admin(){return admin}}})();
