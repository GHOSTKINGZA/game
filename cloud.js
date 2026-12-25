/* cloud.js — keeps players' data in the shop owner's own Firebase (Realtime Database) when the game runs outside claude.ai.
   Plain HTTPS requests, no library. Every device gets an anonymous ID; the player types a nickname, never a real name or e-mail.
   Nothing is sent until the player agrees. online.js uses this through the same doc()/collection() calls as the claude.ai database. */
window.Cloud=(()=>{
const F=window.FIREBASE||{},KEY='pcsim_fb',OKKEY='pcsim_fb_ok',LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const url=String(F.databaseURL||'').replace(/\/+$/,''),ready=!!F.apiKey&&/^https:\/\//.test(url);
let tok=null,uid=null,till=0,ref=LS.get(KEY),wait=null;
const bad=(code,m)=>Object.assign(new Error(m||code),{code});
async function call(u,o){let r;try{r=await fetch(u,o)}catch(e){throw bad('unavailable')}const j=await r.json().catch(()=>null);if(!r.ok)throw bad(r.status==401||r.status==403?'denied':r.status==400?'rejected':'unavailable',j&&j.error&&(j.error.message||j.error));return j}
/* sign in without an account; the refresh token keeps the same ID on this device */
async function sign(){if(tok&&Date.now()<till)return;if(wait)return wait;return wait=(async()=>{try{let j=null;
  if(ref)try{j=await call('https://securetoken.googleapis.com/v1/token?key='+F.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(ref)});tok=j.id_token;uid=j.user_id;ref=j.refresh_token;till=Date.now()+(+j.expires_in-120)*1000}catch(e){if(e.code=='unavailable')throw e;j=null}
  if(!j){j=await call('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+F.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"returnSecureToken":true}'});tok=j.idToken;uid=j.localId;ref=j.refreshToken;till=Date.now()+(+j.expiresIn-120)*1000}
  LS.set(KEY,ref)}finally{wait=null}})()}
const rest=async(path,o)=>{await sign();return call(`${url}/${path.split('/').map(encodeURIComponent).join('/')}.json?auth=${tok}`,o)};
/* live changes under a path (Firebase sends them as server-sent events): f(path,value). Returns a function that stops it */
function stream(path,f,no){let es=null,off=false;const open=async()=>{try{await sign()}catch(e){if(!off)no&&no(e);return}if(off)return;
  es=new EventSource(`${url}/${path.split('/').map(encodeURIComponent).join('/')}.json?auth=${tok}`);
  const got=e=>{const m=JSON.parse(e.data);if(m)f(m.path,m.data)};es.addEventListener('put',got);es.addEventListener('patch',got);
  es.addEventListener('auth_revoked',()=>{es.close();till=0;open()});es.addEventListener('cancel',()=>{es.close();no&&no(bad('denied'))})};
 open();return()=>{off=true;es&&es.close()}}
const snap=(id,v)=>({id,exists:v!=null,data:()=>v});
const doc=p=>({get:async()=>snap(p.split('/').pop(),await rest(p)),set:v=>rest(p,{method:'PUT',body:JSON.stringify(v)}),update:v=>rest(p,{method:'PATCH',body:JSON.stringify(v)}),delete:()=>rest(p,{method:'DELETE'})});
const collection=p=>{const get=async()=>{const v=await rest(p)||{};return{docs:Object.keys(v).map(k=>snap(k,v[k]))}};return{get,doc:k=>doc(p+'/'+k),onSnapshot(ok,no){let last='';const t=async()=>{if(document.hidden)return;try{const s=await get(),k=JSON.stringify(s.docs.map(d=>d.data()));if(k!==last){last=k;ok(s)}}catch(e){no&&no(e)}};t();const h=setInterval(t,30000);return()=>clearInterval(h)}}};   /* shortcut: asks again every 30 s; switch to the event stream if live updates are ever needed */

/* ---------- one record per device: how far people get, for the project report ---------- */
let min=0,sent=0;
async function beat(){if(!uid||!s.started)return;const now=Date.now(),d=doc('players/'+uid);
 const v={nick:String(LS.get('pcsim2_nick')||'').slice(0,20),device:matchMedia('(pointer:coarse)').matches?'mobile':'pc',lang:s.lang,last:now,minutes:(+LS.get('pcsim_min')||0),day:s.day|0,money:Math.max(0,Math.round(myMoney())),jobs:s.jobs|0,rep:s.rep|0,plays:+LS.get('pcsim_plays')||1};
 if(!LS.get('pcsim_first'))LS.set('pcsim_first',String(now));v.first=+LS.get('pcsim_first');try{await d.set(v);sent=now}catch(e){}}
function count(){LS.set('pcsim_plays',String((+LS.get('pcsim_plays')||0)+1));setInterval(()=>{if(!document.hidden&&s.started){LS.set('pcsim_min',String((+LS.get('pcsim_min')||0)+1));if(Date.now()-sent>170000)beat()}},60000);setTimeout(beat,15000);addEventListener('visibilitychange',()=>{if(document.hidden&&Date.now()-sent>20000)beat()})}

/* ---------- ask first ---------- */
const ask=()=>new Promise(res=>{const a=LS.get(OKKEY);if(a)return res(a=='1');const b=document.createElement('div');b.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:120;width:min(560px,calc(100% - 24px));background:var(--p);color:var(--tx);border:3px solid var(--ac);border-radius:20px;padding:14px 16px;font:500 15px/1.45 var(--rd);box-shadow:0 10px 30px #0006';
 b.innerHTML=`<b>☁ ${L(['ขอเก็บข้อมูลการเล่นได้ไหม?','May we save your play data?'])}</b><br>${L(['เก็บแค่ชื่อเล่นที่ตั้งเอง เงิน ดาว จำนวนงาน เวลาเล่น ชนิดเครื่อง และเซฟเกม เพื่อทำอันดับและรายงานโครงงาน ไม่เก็บชื่อจริง อีเมล หรือที่อยู่','Only your nickname, money, stars, jobs, play time, device type and game save, for the leaderboard and the school report. No real name, e-mail or location.'])}<div style="display:flex;gap:8px;margin-top:10px"><button class="go" style="flex:1">${L(['ตกลง','OK'])}</button><button style="flex:1">${L(['ไม่เก็บ','No thanks'])}</button></div>`;
 document.body.appendChild(b);const [y,n]=b.querySelectorAll('button'),end=v=>{LS.set(OKKEY,v?'1':'0');b.remove();res(v)};y.onclick=()=>end(true);n.onclick=()=>end(false)});
/* → [db, user] for online.js, or null when not set up / not allowed / no connection */
async function start(){if(!ready)return null;if(!await ask())return null;await sign();let adm=false;try{adm=await rest('admins/'+uid)===true}catch(e){}count();
 return[{doc,collection},{id:async()=>uid,canEdit:async()=>adm,can:async()=>true}]}
return{ready,start,beat,sign,rest,stream,get uid(){return uid},forget(){LS.set(OKKEY,'0');return uid?Promise.all(['players/','scores/','survey/','data/users/'].map(p=>doc(p+uid).delete().catch(()=>{}))):null}}})();
