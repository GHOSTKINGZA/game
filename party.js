/* party.js — ชวนเพื่อนในห้องเข้ามาเล่นมินิเกมด้วยกัน: บาส (basket.js) ตู้เกม (arcade.js) ห้องหลังฉาก (backroom.js)
   room.js carries the messages; this file knows who plays what with whom. Whoever opened the game owns it.
   Each game gives four functions (GAMES): on() is it open here, join(info) come in as a guest, quit() out again, and got(from, data) for what the others send.
   A game talks through Party.send(data, quick) and asks Party.role ('own', 'guest' or null) and Party.ids (the friends in the same game).
   Loaded before arcade.js: its key listener has to be the first one, the games swallow every key. */
window.Party=(()=>{
const html=document.documentElement,$=q=>document.getElementById(q);
const GAMES={
 bb:{ic:'🏀',n:['สตรีทบาส','Street basketball'],max:2,how:['เพื่อนอยู่ทีมเดียวกับคุณ เข้าได้อีก 2 คน','Friends join your team, up to 2'],on:()=>!!(window.Street3&&Street3.on),busy:()=>Street3.racing,
  join:o=>{const go=n=>{if(!S)return;if(window.Street3)Street3.guest(o);else if(n>80)end(['โหลดสนามไม่ได้ ลองใหม่อีกครั้ง','Could not load the court, please try again']);else setTimeout(()=>go(n+1),250)};if(!window.Street3)Park.play3(1);go(0)},quit:()=>Street3.close(),got:(i,d)=>Street3.net(i,d),seats:()=>window.Street3&&Street3.seats(),hold:()=>Street3.hold()},
 arc:{ic:'🕹️',n:['ตู้เกม','Arcade'],max:1,how:['เพื่อนเป็นผู้เล่นคนที่ 2 ส่วนเกมที่เล่นคนเดียวจะช่วยกันกด','Your friend is player 2; in one-player games you share the buttons'],on:()=>Arcade.isOpen,join:o=>Arcade.guest(o),quit:()=>Arcade.close(),got:(i,d)=>Arcade.net(i,d),seats:()=>Arcade.seats()},
 back:{ic:'🚪',n:['ห้องหลังฉาก','The back room'],max:3,how:['เพื่อนโผล่มาตรงที่คุณอยู่ เข้าได้อีก 3 คน','Friends appear where you are, up to 3'],on:()=>!!(window.Backroom&&Backroom.on),join:o=>Glitch.guest(o,()=>end(['เข้าห้องหลังฉากไม่ได้ ลองใหม่อีกครั้ง','Could not enter the back room, please try again'])),stay:1,quit:()=>Backroom.leave(),got:(i,d)=>Backroom.net(i,d),seats:()=>window.Backroom&&Backroom.seats()}};
let S=null,wait=0;   /* S: {k, own, o: owner's id, ids: the friends in it}; wait: asked to join, waiting for the answer */
const calls=new Map(),no=new Set();   /* games friends have opened to others: id → {k, a}; no: invitations put aside */
const here=()=>Object.keys(GAMES).find(k=>GAMES[k].on())||null,L2=t=>toast(L(t));
const nm=i=>Room.nameOf(i),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const tell=(to,m)=>Room.post(to,m);

/* ---------- the owner's side ---------- */
function invite(){const k=here();if(!k||!Room.on||S&&!S.own)return;if(!S||S.k!=k)S={k,own:true,o:Room.id,ids:[]};S.open=1;tell(-1,{c:'open',k});draw()}
/* somebody new in the room hears of an open game too */
function list(){if(S&&S.own&&S.open)tell(-1,{c:'open',k:S.k});draw()}
function told(){S.ids.forEach(i=>tell(i,{c:'ids',ids:S.ids}));GAMES[S.k].seats();draw()}
/* ---------- the friend's side ---------- */
function join(i){const c=calls.get(i);if(!c||S||wait)return;if(here()){L2(['ออกจากเกมนี้ก่อน แล้วค่อยเข้าไปเล่นกับเพื่อน','Leave this game first, then join your friend']);return}
 wait=1;setTimeout(()=>{if(wait){wait=0;L2(['เพื่อนไม่ตอบ ลองใหม่อีกครั้ง','No answer, please try again']);draw()}},8000);tell(i,{c:'join'});draw()}
function later(i){no.add(i);draw()}
/* out of the shared game, whatever the reason; the games call it from their own exit */
function out(k){if(!S||S.k!=k)return;const o=S;S=null;if(o.own)tell(-1,{c:'shut'});else tell(o.o,{c:'bye'});draw()}
function end(t){if(!S)return;const g=GAMES[S.k],own=S.own;if(own){out(S.k);return}const o=S;S=null;tell(o.o,{c:'bye'});if(g.on())g.quit();if(t)L2(t);draw()}
function gone(i){calls.delete(i);no.delete(i);if(!S)return draw();if(!S.own&&i==S.o){const g=GAMES[S.k];S=null;if(g.on())g.stay?g.seats():g.quit();if(!g.stay)L2(['เพื่อนออกจากเกมแล้ว','Your friend has left the game']);return draw()}
 if(S.ids.includes(i)){S.ids=S.ids.filter(x=>x!=i);if(S.own)told();else GAMES[S.k].seats()}draw()}
function left(){calls.clear();no.clear();wait=0;if(S){const g=GAMES[S.k],own=S.own;S=null;if(g.on()){if(own||g.stay)g.seats();else g.quit()}}draw()}

/* ---------- what arrives. i is set by the host of the room, so nobody can speak for another ---------- */
function got(i,m){if(!m||typeof m!='object')return;const c=m.c;
 if(c=='d'){if(S&&(S.ids.includes(i)||i==S.o)&&m.d&&typeof m.d=='object'&&GAMES[S.k].on())GAMES[S.k].got(i,m.d)}
 else if(c=='open'&&GAMES[m.k]&&Object.prototype.hasOwnProperty.call(GAMES,m.k)){const q=calls.get(i);if(!q||q.k!=m.k){calls.set(i,{k:m.k});no.delete(i);if(!S)tone(880,.12,'triangle',.05)}draw()}
 else if(c=='shut'){if(S&&!S.own&&S.o==i)gone(i);calls.delete(i);draw()}
 else if(c=='join'){if(!S||!S.own||!S.open||!GAMES[S.k].on()){tell(i,{c:'no'});return}if(!S.ids.includes(i)){if(S.ids.length>=GAMES[S.k].max){tell(i,{c:'no',full:1});return}S.ids.push(i)}tell(i,{c:'in',k:S.k,ids:S.ids});told()}
 else if(c=='no'){if(!wait)return;wait=0;L2(m.full?['เต็มแล้ว','It is full']:['เพื่อนออกจากเกมนั้นไปแล้ว','Your friend has left that game']);if(!m.full)calls.delete(i);draw()}
 else if(c=='in'&&wait&&GAMES[m.k]&&calls.get(i)&&calls.get(i).k==m.k){wait=0;if(here()){tell(i,{c:'bye'});return}S={k:m.k,own:false,o:i,ids:ids(m.ids)};if(typeof unmodal=='function')unmodal();if(Menu.isOpen)Menu.hide();if(typeof PC!='undefined'&&PC.isOpen)PC.close();if(s.view!='shop')setView('shop');GAMES[m.k].join({o:i});draw()}
 else if(c=='ids'&&S&&!S.own&&i==S.o){S.ids=ids(m.ids);GAMES[S.k].seats();draw()}
 else if(c=='bye'&&S&&S.own&&S.ids.includes(i))gone_(i)}
function gone_(i){S.ids=S.ids.filter(x=>x!=i);told()}
const ids=a=>Array.isArray(a)?a.filter(x=>Number.isInteger(x)&&x>=0&&x<8).slice(0,7):[];
/* data of the game itself: to everybody in it */
function send(d,quick){if(!S)return;const m={c:'d',d};[S.o,...S.ids].forEach(i=>{if(i!=Room.id)Room.post(i,m,quick)})}

/* ---------- on the screen: a button in every mini-game, a small panel, and the invitation ---------- */
const box=document.createElement('div');box.id='pty';box.innerHTML='<button class="pi"></button><div class="pp_" role="dialog"></div><div class="pc" role="status"></div>';document.body.appendChild(box);
const css=document.createElement('style');css.textContent=`#pty{font-family:var(--rd,"Kanit",sans-serif)}#pty .pi{position:fixed;z-index:72;right:calc(14px + env(safe-area-inset-right,0px));top:calc(66px + env(safe-area-inset-top,0px));display:none;min-height:44px;margin:0;padding:8px 14px;border:0;border-radius:14px;background:#fff8ec;color:#3b2f26;box-shadow:0 3px 10px #0004;font-weight:700;font-size:15px;cursor:pointer}#pty .pi.on{display:block}
#pty .pp_,#pty .pc{position:fixed;z-index:73;display:none;box-sizing:border-box;background:#fff8ec;color:#3b2f26;border-radius:18px;box-shadow:0 10px 34px #0006;padding:16px 18px;font-size:15px;line-height:1.5}#pty .pp_.on,#pty .pc.on{display:block}#pty .pp_{left:50%;top:50%;transform:translate(-50%,-50%);width:min(400px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto}#pty .pc{left:50%;top:calc(70px + env(safe-area-inset-top,0px));transform:translateX(-50%);width:min(380px,calc(100vw - 24px))}
#pty h3{margin:0 0 6px;font-size:19px;color:#3b2f26}#pty p{margin:0 0 10px;color:#3b2f26}#pty .cd_{font-size:32px;font-weight:700;letter-spacing:5px;user-select:all}#pty input{width:100%;box-sizing:border-box;min-height:44px;font-size:16px;margin:4px 0 10px;padding:8px 12px;border:2px solid #d9c6a8;border-radius:12px;background:#fffdf7;color:#3b2f26}#pty .r_{display:flex;gap:8px;flex-wrap:wrap}#pty .r_ button{flex:1;min-height:44px;margin:0;border:0;border-radius:12px;padding:8px 14px;font:inherit;font-weight:600;background:#eadcc4;color:#3b2f26;cursor:pointer}#pty .r_ .g_{background:#1f7f5c;color:#fff}#pty ul{margin:0 0 12px;padding:0;list-style:none}#pty li{padding:3px 0}
@media(pointer:fine){#pty .pi.arc{top:auto;bottom:14px}}/* below the picture, not on the health bars */
@media(max-width:520px){#pty .pi{top:calc(112px + env(safe-area-inset-top,0px));padding:8px 11px;font-size:14px}}`;document.head.appendChild(css);
const bt=box.children[0],pn=box.children[1],pc=box.children[2];let shown=false;
const lab=()=>'👥 '+(S?(S.ids.length+1)+' '+L(['คน','playing']):L(['เชิญเพื่อน','Invite']))+(matchMedia('(pointer:coarse)').matches?'':' (I)');
function draw(){const k=here(),show_=!!k&&!(GAMES[k].busy&&GAMES[k].busy());bt.classList.toggle('on',show_);bt.classList.toggle('arc',k=='arc');const t=lab();if(bt.textContent!=t)bt.textContent=t;if(!show_)shown=false;
 pn.className='pp_'+(shown?' on':'');if(shown&&!(pn.contains(document.activeElement)&&document.activeElement.tagName=='INPUT'))panel(k);
 /* the invitation waits until its reader is out of a game of their own */
 const e=S||k?null:[...calls.keys()].find(i=>!no.has(i)),h=e==null?'':`<h3>${GAMES[calls.get(e).k].ic} ${esc(nm(e))} ${L(['ชวนเล่น','invites you to '])}${L(GAMES[calls.get(e).k].n)}</h3><div class="r_"><button class="g_" data-j="${e}" ${wait?'disabled':''}>${wait?L(['กำลังเข้า…','Joining…']):L(['เข้าไปเล่น','Join'])}</button><button data-n="${e}">${L(['ไว้ก่อน','Not now'])}</button></div>`;
 pc.className='pc'+(h?' on':'');if(pc._h!==h)pc.innerHTML=pc._h=h;if(window.Room&&Room.on)Room.redraw()}
function panel(k){const g=GAMES[k],close=`<button data-x="1">${L(['ปิด','Close'])}</button>`;let h=`<h3>${g.ic} ${L(['ชวนเพื่อนเล่น','Invite friends to '])}${L(g.n)}</h3>`;
 if(!Room.can)h+=`<p>${L(['ตอนนี้ต่อกับเพื่อนไม่ได้ ต้องเปิดเกมจากเว็บของเกม และต้องมีอินเทอร์เน็ต','Friends cannot connect now. Open the game from its own website, with internet'])}</p><div class="r_">${close}</div>`;
 else if(!Room.on)h+=`<p>${L(['เปิดห้องก่อน แล้วบอกรหัส 4 หลักให้เพื่อน','Open a room first, then tell your friends the 4-digit code'])}</p><label>👤 ${L(['ชื่อเล่นที่เพื่อนจะเห็น (อย่าใช้ชื่อจริง)','Nickname your friends will see (not your real name)'])}<input class="nk_" maxlength="20" value="${esc(Room.nick)}" autocomplete="off"></label><p class="ms_" role="status">${esc(Room.msg)}</p><div class="r_"><button class="g_" data-o="1">${L(['เปิดห้องและเชิญ','Open a room and invite'])}</button>${close}</div>`;
 else{const fr=Room.list.filter(x=>x.id!=Room.id),inn=x=>S&&(S.ids.includes(x.id)||S.o==x.id);h+=`<p>${L(['รหัสห้อง','Room code'])} <span class="cd_">${Room.code}</span></p>${fr.length?`<ul>${fr.map(x=>`<li>${inn(x)?'✅':'👤'} ${esc(x.n)}${inn(x)?' · '+L(['เล่นด้วยกันอยู่','playing with you']):''}</li>`).join('')}</ul>`:`<p>${L(['ยังไม่มีเพื่อนในห้อง ให้เพื่อนเปิดเมนู “เล่นกับเพื่อน” แล้วใส่รหัสนี้','Nobody else is in the room yet. Friends open “Play with friends” in the menu and type this code'])}</p>`}<p>${L(g.how)}</p>${S&&S.open?`<p>📣 ${L(['ส่งคำเชิญแล้ว คนที่เข้าห้องทีหลังก็เห็น','Invitation sent. People who join the room later see it too'])}</p>`:''}<div class="r_">${S&&(!S.own||S.open)?'':`<button class="g_" data-i="1">${L(['เชิญทุกคนในห้อง','Invite everybody in the room'])}</button>`}${close}</div>`}
 if(pn._h!==h)pn.innerHTML=pn._h=h}
function toggle(){const k=here();if(!k||GAMES[k].busy&&GAMES[k].busy())return;shown=!shown;if(shown){if(document.exitPointerLock)try{document.exitPointerLock()}catch(e){}if(!S&&GAMES[k].hold)GAMES[k].hold()}else if(document.activeElement)document.activeElement.blur();draw()}
async function open(){Online.setNick(pn.querySelector('.nk_').value);document.activeElement&&document.activeElement.blur();if(!Room.nick){const e=pn.querySelector('.ms_');e.textContent=L(['ตั้งชื่อเล่นก่อน','Set a nickname first']);return}const p=Room.create();draw();await p;if(Room.on)invite();draw()}
bt.onclick=e=>{e.currentTarget.blur();toggle()};
box.addEventListener('click',e=>{const d=(e.target.closest('button')||{}).dataset;if(!d)return;if(d.x)toggle();else if(d.o)open();else if(d.i)invite();else if(d.j)join(+d.j);else if(d.n)later(+d.n)});
['pointerdown','pointerup','wheel'].forEach(n=>box.addEventListener(n,e=>e.stopPropagation()));
addEventListener('keydown',e=>{if(box.contains(e.target)&&e.target.tagName=='INPUT'){e.stopImmediatePropagation();if(e.code=='Enter')open();else if(e.code=='Escape')toggle();return}
 if(shown&&e.code=='Escape'){e.preventDefault();e.stopImmediatePropagation();toggle();return}if(shown&&box.contains(e.target)&&/^(Tab|Enter|Space)$/.test(e.code)){e.stopImmediatePropagation();return}
 if(e.code=='KeyI'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&here()&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'')){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
addEventListener('keyup',e=>{if(box.contains(e.target)&&e.target.tagName=='INPUT')e.stopImmediatePropagation()},true);
setInterval(()=>{if(!window.Room)return;/* a game closed some other way */if(S&&S.own&&!GAMES[S.k].on())out(S.k);if(here()||bt.classList.contains('on')||pc.classList.contains('on')||calls.size)draw()},300);
/* lines for the panel of the room (T) */
const rows=()=>[...calls].map(([i,c])=>`<p>${GAMES[c.k].ic} ${esc(nm(i))} ${L(['กำลังเล่น','is playing '])} ${L(GAMES[c.k].n)} ${S||here()?'':`<button class="go" onclick="Party.join(${i})">${L(['เข้าไปเล่น','Join'])}</button>`}</p>`).join('');
return{invite,join,out,end,gone,left,got,list,send,rows,toggle,get role(){return S?S.own?'own':'guest':null},get ids(){return S?S.ids:[]},get owner(){return S?S.o:null},get busy(){return !!here()},get calls(){return calls}}})();
